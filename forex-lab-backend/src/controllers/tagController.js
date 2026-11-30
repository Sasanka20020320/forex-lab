const pool = require("../config/db");

// Get all tags
const getTags = async (req, res) => {
    try {
        const [tags] = await pool.query(
            `SELECT
                tag_id,
                tag_name
            FROM tags
            ORDER BY tag_name ASC`
        );

        res.status(200).json({
            success: true,
            count: tags.length,
            data: tags
        });
    } catch (error) {
        console.error("Error fetching tags:", error.message);

        res.status(500).json({
            success: false,
            message: "Failed to retrive tags"
        });
    }
};

// Get a single tag by ID
const getTagById = async (req, res) => {
    const id = Number(req.params.id);

    // Validate tag ID
    if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({
            success: false,
            message: "Invalid tag ID"
        });
    }

    try {
        const [tags] = await pool.query(
            `SELECT tag_id, tag_name
            FROM tags
            WHERE tag_id = ?`,
            [id]
        );

        if (tags.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Tag not found"
            });
        }

        res.status(200).json({
            success: true,
            data: tags[0]
        });
    } catch (error) {
        console.error("Error fetching tag:", error.message);

        res.status(500).json({
            success: false,
            message: "Failed to retrieve tag"
        });
    }
};

// Create a new tag
const createTag = async (req, res) => {
    const { tag_name } = req.body;

    // Validate tag name
    if (
        typeof tag_name !== "string" ||
        tag_name.trim().length === 0 ||
        tag_name.trim().length > 50
    ) {
        return res.status(400).json({
            success: false,
            message: "Tag name is required and must not exceed 50 characters"
        });
    }

    try {
        const cleanedName = tag_name.trim();

        // Check for duplicate tag names
        const [existingTags] = await pool.query(
            "SELECT tag_id FROM tags WHERE tag_name = ?",
            [cleanedName]
        );

        if (existingTags.length > 0) {
            return res.status(409).json({
                success: false,
                message: "A tag with this name already exists"
            });
        }

        // Insert new tag
        const [result] = await pool.execute(
            "INSERT INTO tags (tag_name) VALUES (?)",
            [cleanedName]
        );

        res.status(201).json({
            success: true,
            message: "Tag created successfully",
            data: {
                tag_id: result.insertId,
                tag_name: cleanedName
            }
        });
    } catch (error) {
        console.error("Error creating tag:", error.message);

        res.status(500).json({
            success: false,
            message: "Failed to create tag"
        });
    }
};

// Update a tag
const updateTag = async (req, res) => {
    const id = Number(req.params.id);
    const { tag_name } = req.body;

    // Validate tag ID
    if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({
            success: false,
            message: "Invalid tag ID"
        });
    }

    // Validate request body
    if (!req.body ||
        typeof req.body !== "object" ||
        Array.isArray(req.body) ||
        Object.keys(req.body).length === 0
    ) {
        return res.status(400).json({
            success: false,
            message: "Request body cannot be empty"
        });
    }

    // Reject unsupported fields
    if (Object.keys(req.body).some(field => field !== "tag_name")) {
        return res.status(400).json({
            success: false,
            message: "Only tag_name can be updated"
        });
    }

    // Validate tag name
    if (
        typeof tag_name !== "string" ||
        tag_name.trim().length === 0 ||
        tag_name.trim().length > 50
    ) {
        return res.status(400).json({
            success: false,
            message: "Tag name is required and must not exceed 50 characters"
        });
    }

    try {
        // Check whether the tag exists
        const [tags] = await pool.query(
            "SELECT tag_id FROM tags WHERE tag_id = ?",
            [id]
        );

        if (tags.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Tag not found"
            });
        }

        const cleanedName = tag_name.trim();

        // Check for duplicate names (excluding the currect tag)
        const [existingTags] = await pool.query(
            "SELECT tag_id FROM tags WHERE tag_name = ? AND tag_id != ?",
            [cleanedName, id]
        );

        if (existingTags.length > 0) {
            return res.status(400).json({
                success: false,
                message: "A tag with this name already exists"
            });
        }

        // Update tag
        await pool.execute(
            "UPDATE tags SET tag_name = ? WHERE tag_id = ?",
            [cleanedName, id]
        );

        res.status(200).json({
            success: true,
            message: "Tag updated successfully",
            data: {
                tag_id: id,
                tag_name: cleanedName
            }
        });
    } catch (error) {
        console.error("Error updating tag:", error.message);

        res.status(500).json({
            success: false,
            message: "Failed to update tag"
        });
    }
};

// Delete a tag
const deleteTag = async (req, res) => {
    const id = Number(req.params.id);

    // Validate tag ID
    if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({
            success: false,
            message: "Invalid tag ID"
        });
    }

    try {
        // Check whether the tag exists
        const [tags] = await pool.query(
            "SELECT tag_id FROM tags WHERE tag_id = ?",
            [id]
        );

        if (tags.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Tag not found"
            });
        }

        // Check whether the tag is assigned to any trades
        const [assignements] = await pool.query(
            "SELECT trade_id FROM trade_tags WHERE tag_id = ? LIMIT 1",
            [id] 
        );

        if (assignements.length > 0) {
            return res.status(409).json({
                success: false,
                message: "Cannot delete a tag that is assigned to trades"
            });
        }

        // Delete the tag
        await pool.execute(
            "DELETE FROM tags WHERE tag_id = ?",
            [id]
        );

        res.status(200).json({
            success: true,
            message: "Tag deleted successfully"
        });
    } catch (error) {
        console.error("Error deleting tag:", error.message);

        res.status(500).json({
            success: false,
            message: "Failed to delete tag"
        });
    }
};

module.exports = {
    getTags,
    getTagById,
    createTag,
    updateTag,
    deleteTag
};