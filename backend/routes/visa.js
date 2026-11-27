const express = require('express');
const router = express.Router();
const { body, validationResult, query, param } = require('express-validator');
const VisaAssistance = require('../models/VisaAssistance');
const { protect } = require('../middleware/auth');

// ============ VISA INFORMATION ENDPOINTS ============

// GET all visa information
// @route   GET /api/visa/info
// @access  Public
router.get('/info', async (req, res) => {
  try {
    const visas = await VisaAssistance.find({ isActive: true })
      .select('-denialReasons -appealProcess');

    if (!visas || visas.length === 0) {
      return res.status(200).json({
        success: true,
        count: 0,
        data: [],
        message: 'No visa information available'
      });
    }

    res.status(200).json({
      success: true,
      count: visas.length,
      data: visas
    });
  } catch (error) {
    console.error('Error fetching visa info:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching visa information',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Server error'
    });
  }
});

// GET visa info for specific country and type
// @route   GET /api/visa/info/:country/:visaType
// @access  Public
router.get('/info/:country/:visaType',
  [
    param('country').notEmpty().trim(),
    param('visaType').notEmpty().trim().toLowerCase()
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }

    try {
      const visa = await VisaAssistance.findOne({
        country: req.params.country,
        visaType: req.params.visaType,
        isActive: true
      });

      if (!visa) {
        return res.status(404).json({
          success: false,
          message: `Visa information for ${req.params.country} (${req.params.visaType}) not found`
        });
      }

      res.status(200).json({
        success: true,
        data: visa
      });
    } catch (error) {
      console.error('Error fetching visa info:', error);
      res.status(500).json({
        success: false,
        message: 'Error fetching visa information',
        error: process.env.NODE_ENV === 'development' ? error.message : 'Server error'
      });
    }
  }
);

// GET visa types available for a country
// @route   GET /api/visa/countries/:country
// @access  Public
router.get('/countries/:country',
  param('country').notEmpty().trim(),
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }

    try {
      const visas = await VisaAssistance.find({
        country: req.params.country,
        isActive: true
      }).select('visaType processingTime fees difficulty successRate');

      if (!visas || visas.length === 0) {
        return res.status(200).json({
          success: true,
          count: 0,
          data: [],
          message: `No visa types available for ${req.params.country}`
        });
      }

      res.status(200).json({
        success: true,
        count: visas.length,
        data: visas
      });
    } catch (error) {
      console.error('Error fetching visa types:', error);
      res.status(500).json({
        success: false,
        message: 'Error fetching visa types',
        error: process.env.NODE_ENV === 'development' ? error.message : 'Server error'
      });
    }
  }
);

// GET all available countries for visa
// @route   GET /api/visa/countries
// @access  Public
router.get('/countries', async (req, res) => {
  try {
    const countries = await VisaAssistance.distinct('country', { isActive: true });

    if (!countries || countries.length === 0) {
      return res.status(200).json({
        success: true,
        count: 0,
        data: [],
        message: 'No countries available'
      });
    }

    res.status(200).json({
      success: true,
      count: countries.length,
      data: countries.sort()
    });
  } catch (error) {
    console.error('Error fetching countries:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching countries',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Server error'
    });
  }
});

// GET visa requirements checklist
// @route   GET /api/visa/requirements/:country/:visaType
// @access  Public
router.get('/requirements/:country/:visaType',
  [
    param('country').notEmpty().trim(),
    param('visaType').notEmpty().trim().toLowerCase()
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }

    try {
      const visa = await VisaAssistance.findOne({
        country: req.params.country,
        visaType: req.params.visaType,
        isActive: true
      }).select('requirements commonDocuments tips difficulty successRate');

      if (!visa) {
        return res.status(404).json({
          success: false,
          message: 'Visa requirements not found'
        });
      }

      res.status(200).json({
        success: true,
        data: {
          country: req.params.country,
          visaType: req.params.visaType,
          requirements: visa.requirements,
          commonDocuments: visa.commonDocuments,
          tips: visa.tips,
          difficulty: visa.difficulty,
          successRate: visa.successRate
        }
      });
    } catch (error) {
      console.error('Error fetching requirements:', error);
      res.status(500).json({
        success: false,
        message: 'Error fetching visa requirements',
        error: process.env.NODE_ENV === 'development' ? error.message : 'Server error'
      });
    }
  }
);

// GET processing time estimate
// @route   GET /api/visa/processing-time/:country/:visaType
// @access  Public
router.get('/processing-time/:country/:visaType',
  [
    param('country').notEmpty().trim(),
    param('visaType').notEmpty().trim().toLowerCase(),
    query('channel').optional().isIn(['online', 'offline', 'vfs', 'embassy'])
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }

    try {
      const visa = await VisaAssistance.findOne({
        country: req.params.country,
        visaType: req.params.visaType,
        isActive: true
      });

      if (!visa) {
        return res.status(404).json({
          success: false,
          message: 'Visa information not found'
        });
      }

      let processingInfo = {
        standard: {
          min: visa.processingTime.min,
          max: visa.processingTime.max,
          unit: 'days'
        },
        channels: visa.applicationChannels.map(ch => ({
          type: ch.type,
          name: ch.name,
          processingTime: ch.processingTime || 'N/A'
        }))
      };

      if (req.query.channel) {
        const channel = visa.applicationChannels.find(ch => ch.type === req.query.channel);
        if (channel) {
          processingInfo.selectedChannel = channel;
        }
      }

      res.status(200).json({
        success: true,
        data: processingInfo
      });
    } catch (error) {
      console.error('Error fetching processing time:', error);
      res.status(500).json({
        success: false,
        message: 'Error fetching processing time',
        error: process.env.NODE_ENV === 'development' ? error.message : 'Server error'
      });
    }
  }
);

// GET visa fees and cost breakdown
// @route   GET /api/visa/fees/:country/:visaType
// @access  Public
router.get('/fees/:country/:visaType',
  [
    param('country').notEmpty().trim(),
    param('visaType').notEmpty().trim().toLowerCase()
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }

    try {
      const visa = await VisaAssistance.findOne({
        country: req.params.country,
        visaType: req.params.visaType,
        isActive: true
      }).select('fees relatedServices onArrivalVisa applicationChannels');

      if (!visa) {
        return res.status(404).json({
          success: false,
          message: 'Visa information not found'
        });
      }

      const costBreakdown = {
        visaFee: {
          amount: visa.fees.amount,
          currency: visa.fees.currency,
          category: visa.fees.category
        },
        additionalServices: visa.relatedServices,
        applicationChannels: visa.applicationChannels.map(ch => ({
          type: ch.type,
          name: ch.name
        }))
      };

      if (visa.onArrivalVisa.available) {
        costBreakdown.onArrivalVisa = {
          available: true,
          fee: visa.onArrivalVisa.fee,
          processingTime: visa.onArrivalVisa.processingTime
        };
      }

      res.status(200).json({
        success: true,
        data: costBreakdown
      });
    } catch (error) {
      console.error('Error fetching fees:', error);
      res.status(500).json({
        success: false,
        message: 'Error fetching visa fees',
        error: process.env.NODE_ENV === 'development' ? error.message : 'Server error'
      });
    }
  }
);

// GET comparison of visa types for a country
// @route   GET /api/visa/compare/:country
// @access  Public
router.get('/compare/:country',
  param('country').notEmpty().trim(),
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }

    try {
      const visas = await VisaAssistance.find({
        country: req.params.country,
        isActive: true
      }).select('visaType processingTime fees validity stayDuration difficulty successRate restrictions');

      if (!visas || visas.length === 0) {
        return res.status(404).json({
          success: false,
          message: `No visa types found for ${req.params.country}`
        });
      }

      const comparison = visas.map(visa => ({
        visaType: visa.visaType,
        processingDays: `${visa.processingTime.min}-${visa.processingTime.max}`,
        fee: `${visa.fees.amount} ${visa.fees.currency}`,
        validity: visa.validity.duration + ' ' + visa.validity.unit,
        stayDuration: visa.stayDuration.max + ' ' + visa.stayDuration.unit,
        difficulty: visa.difficulty,
        successRate: visa.successRate + '%',
        restrictions: visa.restrictions
      }));

      res.status(200).json({
        success: true,
        count: comparison.length,
        country: req.params.country,
        data: comparison
      });
    } catch (error) {
      console.error('Error comparing visas:', error);
      res.status(500).json({
        success: false,
        message: 'Error comparing visas',
        error: process.env.NODE_ENV === 'development' ? error.message : 'Server error'
      });
    }
  }
);

// GET easy visa countries (difficulty = easy)
// @route   GET /api/visa/easy
// @access  Public
router.get('/easy', async (req, res) => {
  try {
    const visas = await VisaAssistance.find({
      difficulty: 'easy',
      isActive: true
    })
      .select('country visaType processingTime fees successRate')
      .sort({ successRate: -1 })
      .limit(10);

    if (!visas || visas.length === 0) {
      return res.status(200).json({
        success: true,
        count: 0,
        data: [],
        message: 'No easy visa options found'
      });
    }

    res.status(200).json({
      success: true,
      count: visas.length,
      data: visas
    });
  } catch (error) {
    console.error('Error fetching easy visas:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching visa options',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Server error'
    });
  }
});

// GET tips for visa approval
// @route   GET /api/visa/tips/:country/:visaType
// @access  Public
router.get('/tips/:country/:visaType',
  [
    param('country').notEmpty().trim(),
    param('visaType').notEmpty().trim().toLowerCase()
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }

    try {
      const visa = await VisaAssistance.findOne({
        country: req.params.country,
        visaType: req.params.visaType,
        isActive: true
      }).select('tips denialReasons commonDocuments');

      if (!visa) {
        return res.status(404).json({
          success: false,
          message: 'Visa information not found'
        });
      }

      res.status(200).json({
        success: true,
        data: {
          approvalTips: visa.tips,
          commonReasonsForRejection: visa.denialReasons,
          mustHaveDocuments: visa.commonDocuments
        }
      });
    } catch (error) {
      console.error('Error fetching tips:', error);
      res.status(500).json({
        success: false,
        message: 'Error fetching visa tips',
        error: process.env.NODE_ENV === 'development' ? error.message : 'Server error'
      });
    }
  }
);

// GET on-arrival visa options
// @route   GET /api/visa/on-arrival/:country
// @access  Public
router.get('/on-arrival/:country',
  param('country').notEmpty().trim(),
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }

    try {
      const visas = await VisaAssistance.find({
        country: req.params.country,
        'onArrivalVisa.available': true,
        isActive: true
      }).select('visaType onArrivalVisa requirements');

      if (!visas || visas.length === 0) {
        return res.status(200).json({
          success: true,
          count: 0,
          data: [],
          message: `No on-arrival visa available for ${req.params.country}`
        });
      }

      res.status(200).json({
        success: true,
        count: visas.length,
        data: visas
      });
    } catch (error) {
      console.error('Error fetching on-arrival visa:', error);
      res.status(500).json({
        success: false,
        message: 'Error fetching on-arrival visa information',
        error: process.env.NODE_ENV === 'development' ? error.message : 'Server error'
      });
    }
  }
);

module.exports = router;
