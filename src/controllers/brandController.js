const { pool } = require('../models/database');
const { validateBrandData, validateStatusTransition, validateNoteContent, validateStatus, STATUSES } = require('../utils/validators');

// Create a new brand
const createBrand = async (req, res) => {
    try {
        const { brand_name, founder_name, category, monthly_revenue, website } = req.body;
        
        // Validate input
        const validation = validateBrandData(req.body);
        if (!validation.valid) {
            return res.status(400).json({
                success: false,
                errors: validation.errors
            });
        }
        
        const [result] = await pool.query(
            `INSERT INTO brands (brand_name, founder_name, category, monthly_revenue, website, status) 
             VALUES (?, ?, ?, ?, ?, ?)`,
            [brand_name.trim(), founder_name.trim(), category.trim(), monthly_revenue || 0, website || null, STATUSES.SUBMITTED]
        );
        
        const [brand] = await pool.query('SELECT * FROM brands WHERE id = ?', [result.insertId]);
        
        res.status(201).json({
            success: true,
            data: brand[0]
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error creating brand',
            error: error.message
        });
    }
};

// Get all brands with optional filters
const getBrands = async (req, res) => {
    try {
        const { status, category } = req.query;
        
        let query = 'SELECT * FROM brands WHERE 1=1';
        const params = [];
        
        if (status) {
            query += ' AND status = ?';
            params.push(status);
        }
        
        if (category) {
            query += ' AND category = ?';
            params.push(category);
        }
        
        query += ' ORDER BY created_at DESC';
        
        const [brands] = await pool.query(query, params);
        
        res.json({
            success: true,
            count: brands.length,
            data: brands
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching brands',
            error: error.message
        });
    }
};

// Get a single brand by ID
const getSingleBrand = async (req, res) => {
    try {
        const { id } = req.params;
        
        const [brands] = await pool.query('SELECT * FROM brands WHERE id = ?', [id]);
        
        if (brands.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Brand not found'
            });
        }
        
        const brand = brands[0];
        
        // Get notes for this brand
        const [notes] = await pool.query('SELECT id, note, created_at FROM notes WHERE brand_id = ? ORDER BY created_at DESC', [id]);
        
        res.json({
            success: true,
            data: {
                id: brand.id,
                brand_name: brand.brand_name,
                founder_name: brand.founder_name,
                category: brand.category,
                monthly_revenue: parseFloat(brand.monthly_revenue),
                website: brand.website,
                status: brand.status,
                created_at: brand.created_at,
                updated_at: brand.updated_at,
                notes: notes
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching brand',
            error: error.message
        });
    }
};

// Update brand status
const updateStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const { status: newStatus } = req.body;
        
        const [brands] = await pool.query('SELECT * FROM brands WHERE id = ?', [id]);
        
        if (brands.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Brand not found'
            });
        }
        
        const brand = brands[0];
        
        // Validate status value
        const statusValidation = validateStatus(newStatus);
        if (!statusValidation.valid) {
            return res.status(400).json({
                success: false,
                error: statusValidation.message
            });
        }
        
        // Validate status transition
        const transitionValidation = validateStatusTransition(brand.status, newStatus);
        if (!transitionValidation.valid) {
            return res.status(400).json({
                success: false,
                error: transitionValidation.message
            });
        }
        
        // Update status
        await pool.query('UPDATE brands SET status = ? WHERE id = ?', [newStatus, id]);
        
        const [updatedBrand] = await pool.query('SELECT * FROM brands WHERE id = ?', [id]);
        
        res.json({
            success: true,
            data: {
                id: updatedBrand[0].id,
                brand_name: updatedBrand[0].brand_name,
                status: updatedBrand[0].status,
                updated_at: updatedBrand[0].updated_at
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error updating status',
            error: error.message
        });
    }
};

// Add a note to a brand
const addNote = async (req, res) => {
    try {
        const { id } = req.params;
        const { note } = req.body;
        
        const [brands] = await pool.query('SELECT * FROM brands WHERE id = ?', [id]);
        
        if (brands.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Brand not found'
            });
        }
        
        // Validate note content
        const validation = validateNoteContent(note);
        if (!validation.valid) {
            return res.status(400).json({
                success: false,
                error: validation.message
            });
        }
        
        const [result] = await pool.query(
            'INSERT INTO notes (brand_id, note) VALUES (?, ?)',
            [id, note.trim()]
        );
        
        const [newNote] = await pool.query('SELECT id, note, created_at FROM notes WHERE id = ?', [result.insertId]);
        
        res.status(201).json({
            success: true,
            data: newNote[0]
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error adding note',
            error: error.message
        });
    }
};

// Get dashboard summary
const getSummary = async (req, res) => {
    try {
        const [brands] = await pool.query('SELECT status FROM brands');
        
        const summary = {
            total: brands.length,
            submitted: 0,
            under_review: 0,
            shortlisted: 0,
            accepted: 0,
            rejected: 0
        };
        
        brands.forEach(brand => {
            switch (brand.status) {
                case STATUSES.SUBMITTED:
                    summary.submitted++;
                    break;
                case STATUSES.UNDER_REVIEW:
                    summary.under_review++;
                    break;
                case STATUSES.SHORTLISTED:
                    summary.shortlisted++;
                    break;
                case STATUSES.ACCEPTED:
                    summary.accepted++;
                    break;
                case STATUSES.REJECTED:
                    summary.rejected++;
                    break;
            }
        });
        
        res.json({
            success: true,
            data: summary
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching summary',
            error: error.message
        });
    }
};

module.exports = {
    createBrand,
    getBrands,
    getSingleBrand,
    updateStatus,
    addNote,
    getSummary
};