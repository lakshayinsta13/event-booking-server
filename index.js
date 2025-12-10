const express = require("express");
const cors = require("cors");
const pool = require("./db");

const app = express();

app.use(cors());
app.use(express.json());

// Test route
app.get("/", (req, res) => {
    res.send("API is working!");
});

/* ---------------------------------------------------
   GET ALL BOOKINGS
--------------------------------------------------- */
app.get("/bookings", async (req, res) => {
    try {
        const sql = "SELECT * FROM bookings ORDER BY id ASC";
        const result = await pool.query(sql);
        res.json(result.rows);

    } catch (err) {
        console.error("Database error:", err.message);
        res.status(500).send("Database error");
    }
});

/* ---------------------------------------------------
   CREATE A NEW BOOKING  (FULL FIELDS LIKE YOUR FLASK APP)
--------------------------------------------------- */
app.post("/bookings", async (req, res) => {
    let {
        name,
        phone,
        location,
        event_date,
        event_time,
        event_type,
        guest_count,
        items,
        estimated_price
    } = req.body;

    // ---------- VALIDATION ----------
    if (!phone || !/^\d{10}$/.test(phone)) {
        return res.status(400).json({ message: "Phone number must be exactly 10 digits." });
    }

    if (!name || !location || !event_date || !event_time || !event_type) {
        return res.status(400).json({ message: "Please fill in all required fields." });
    }

    // Convert items array → comma-separated string (same as Python)
    const items_str = Array.isArray(items) ? items.join(", ") : "";

    try {
        guest_count = guest_count ? parseInt(guest_count) : 0;
        estimated_price = estimated_price ? parseFloat(estimated_price) : 0;
    } catch {
        return res.status(400).json({ message: "Guest count and estimated price must be numbers." });
    }

    // ---------- DATABASE INSERT ----------
    try {
        const sql = `
            INSERT INTO bookings 
            (name, phone, location, event_date, event_time, event_type, guest_count, items_selected, estimated_price)
            VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)
            RETURNING *
        `;

        const result = await pool.query(sql, [
            name, phone, location, event_date, event_time, event_type, guest_count, items_str, estimated_price
        ]);

        res.status(201).json({
            message: "Booking created successfully",
            booking: result.rows[0]
        });

    } catch (err) {
        console.error("Database error:", err.message);
        res.status(500).send("Internal server error. Please try again later.");
    }
});

/* ---------------------------------------------------
   DELETE A BOOKING
--------------------------------------------------- */
app.delete("/bookings/:id", async (req, res) => {
    const id = req.params.id;

    try {
        const sql = "DELETE FROM bookings WHERE id = $1";
        const result = await pool.query(sql, [id]);

        if (result.rowCount === 0) {
            return res.status(404).json({ message: "Booking not found" });
        }

        res.json({ message: "Booking deleted successfully" });

    } catch (err) {
        console.error("Database error:", err.message);
        res.status(500).send("Database error");
    }
});

/* ---------------------------------------------------
   UPDATE A BOOKING  (FULL UPDATE LIKE FLASK)
--------------------------------------------------- */
app.put("/bookings/:id", async (req, res) => {
    const id = req.params.id;

    let {
        name,
        phone,
        location,
        event_date,
        event_time,
        event_type,
        guest_count,
        items,
        estimated_price
    } = req.body;

    if (!phone || !/^\d{10}$/.test(phone)) {
        return res.status(400).json({ message: "Phone number must be exactly 10 digits." });
    }

    if (!name || !location || !event_date || !event_time || !event_type) {
        return res.status(400).json({ message: "Please fill in all required fields." });
    }

    const items_str = Array.isArray(items) ? items.join(", ") : "";

    try {
        guest_count = parseInt(guest_count);
        estimated_price = parseFloat(estimated_price);
    } catch (err) {
        return res.status(400).json({ message: "Guest count and estimated price must be numbers." });
    }

    try {
        const sql = `
            UPDATE bookings
            SET name=$1, phone=$2, location=$3, event_date=$4, event_time=$5, 
                event_type=$6, guest_count=$7, items_selected=$8, estimated_price=$9
            WHERE id=$10
        `;

        const result = await pool.query(sql, [
            name, phone, location, event_date, event_time, event_type,
            guest_count, items_str, estimated_price, id
        ]);

        if (result.rowCount === 0) {
            return res.status(404).json({ message: "Booking not found" });
        }

        res.json({ message: "Booking updated successfully" });

    } catch (err) {
        console.error("Database error:", err.message);
        res.status(500).send("Database error");
    }
});

/* ---------------------------------------------------
   START SERVER
--------------------------------------------------- */
app.listen(3000, () => {
    console.log("Server running on port 3000");
});
