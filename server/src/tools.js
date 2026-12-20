import { pool } from "./db.js";

export const toolDefinitions = [
  {
    type: "function",
    function: {
      name: "search_properties",
      description: "Search available properties using the customer's budget, preferred city/location, bedroom count, or property type. Use this before recommending properties.",
      parameters: {
        type: "object",
        properties: {
          city: { type: "string", description: "Preferred city, for example Hyderabad or Chennai." },
          location: { type: "string", description: "Preferred locality or area." },
          max_budget: { type: "number", description: "Maximum total budget in the same currency as property prices." },
          min_budget: { type: "number", description: "Minimum total budget." },
          bedrooms: { type: "integer", description: "Minimum/desired number of bedrooms." },
          property_type: { type: "string", enum: ["Apartment", "Villa", "House", "Plot"] }
        },
        additionalProperties: false
      }
    }
  },
  {
    type: "function",
    function: {
      name: "create_lead",
      description: "Save a prospective customer's details as a lead. Ask for the customer's name before calling. Email and phone can be null if not provided. Do not invent customer details.",
      parameters: {
        type: "object",
        properties: {
          full_name: { type: "string" },
          email: { type: ["string", "null"] },
          phone: { type: ["string", "null"] },
          budget: { type: ["number", "null"] },
          preferred_location: { type: ["string", "null"] },
          requirements: { type: ["string", "null"] }
        },
        required: ["full_name", "email", "phone", "budget", "preferred_location", "requirements"],
        additionalProperties: false
      }
    }
  },
  {
    type: "function",
    function: {
      name: "schedule_property_visit",
      description: "Schedule a property visit for an existing lead. Only call after the customer clearly asks to schedule and supplies a valid lead ID, property ID, and date/time. Do not claim that a visit is booked unless this tool succeeds.",
      parameters: {
        type: "object",
        properties: {
          lead_id: { type: "integer" },
          property_id: { type: "integer" },
          visit_datetime: { type: "string", description: "Local date and time in YYYY-MM-DD HH:mm:ss format." },
          notes: { type: ["string", "null"] }
        },
        required: ["lead_id", "property_id", "visit_datetime", "notes"],
        additionalProperties: false
      }
    }
  }
];

function asNullableString(value) {
  if (value === undefined || value === null || value === "") return null;
  return String(value).trim() || null;
}

export async function executeTool(name, args) {
  if (name === "search_properties") {
    const where = ["status = 'Available'"];
    const values = [];
    if (args.city) { where.push("city LIKE ?"); values.push(`%${String(args.city).trim()}%`); }
    if (args.location) { where.push("locality LIKE ?"); values.push(`%${String(args.location).trim()}%`); }
    if (args.min_budget !== undefined && args.min_budget !== null) { where.push("price >= ?"); values.push(Number(args.min_budget)); }
    if (args.max_budget !== undefined && args.max_budget !== null) { where.push("price <= ?"); values.push(Number(args.max_budget)); }
    if (args.bedrooms !== undefined && args.bedrooms !== null) { where.push("bedrooms >= ?"); values.push(Number(args.bedrooms)); }
    if (args.property_type) { where.push("property_type = ?"); values.push(String(args.property_type)); }

    const sql = `SELECT id, title, property_type, city, locality, address, price, bedrooms, bathrooms, area_sqft, description, status
                 FROM properties WHERE ${where.join(" AND ")} ORDER BY price ASC LIMIT 10`;
    const [rows] = await pool.execute(sql, values);
    return { count: rows.length, properties: rows };
  }

  if (name === "create_lead") {
    const fullName = String(args.full_name || "").trim();
    if (fullName.length < 2) throw new Error("A valid customer name is required to create a lead.");
    const email = asNullableString(args.email);
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error("The email address does not look valid.");
    const budget = args.budget === null || args.budget === undefined ? null : Number(args.budget);
    if (budget !== null && (!Number.isFinite(budget) || budget < 0)) throw new Error("Budget must be a non-negative number.");

    const [result] = await pool.execute(
      `INSERT INTO leads (full_name, email, phone, budget, preferred_location, requirements)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [fullName, email, asNullableString(args.phone), budget, asNullableString(args.preferred_location), asNullableString(args.requirements)]
    );
    return { success: true, lead_id: result.insertId, message: `Lead created for ${fullName}.` };
  }

  if (name === "schedule_property_visit") {
    const leadId = Number(args.lead_id);
    const propertyId = Number(args.property_id);
    if (!Number.isInteger(leadId) || leadId < 1 || !Number.isInteger(propertyId) || propertyId < 1) {
      throw new Error("A valid lead ID and property ID are required.");
    }
    const normalizedDate = String(args.visit_datetime || "").trim().replace("T", " ");
    if (!/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}(:\d{2})?$/.test(normalizedDate)) {
      throw new Error("Use date/time format YYYY-MM-DD HH:mm:ss.");
    }
    const visitDate = new Date(normalizedDate.replace(" ", "T"));
    if (Number.isNaN(visitDate.getTime()) || visitDate.getTime() <= Date.now()) {
      throw new Error("The visit date and time must be in the future.");
    }
    const [leads] = await pool.execute("SELECT id FROM leads WHERE id = ?", [leadId]);
    if (!leads.length) throw new Error(`Lead ${leadId} was not found.`);
    const [properties] = await pool.execute("SELECT id, title FROM properties WHERE id = ? AND status = 'Available'", [propertyId]);
    if (!properties.length) throw new Error(`Available property ${propertyId} was not found.`);

    const [result] = await pool.execute(
      `INSERT INTO property_visits (lead_id, property_id, visit_datetime, notes)
       VALUES (?, ?, ?, ?)`,
      [leadId, propertyId, normalizedDate.length === 16 ? `${normalizedDate}:00` : normalizedDate, asNullableString(args.notes)]
    );
    return { success: true, visit_id: result.insertId, lead_id: leadId, property_id: propertyId, property_title: properties[0].title, visit_datetime: normalizedDate };
  }

  throw new Error(`Unknown tool: ${name}`);
}
