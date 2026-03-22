const Joi = require('joi');

const validate = (schema) => (req, res, next) => {
  const { error } = schema.validate(req.body, { abortEarly: false });
  if (error) {
    const details = error.details.map((d) => d.message);
    return res.status(400).json({ error: 'Validation failed', details });
  }
  next();
};

const schemas = {
  register: Joi.object({
    email: Joi.string().email().required(),
    password: Joi.string().min(8).max(72).required(),
  }),
  login: Joi.object({
    email: Joi.string().email().required(),
    password: Joi.string().required(),
  }),
  addAccount: Joi.object({
    cloud_provider: Joi.string().valid('aws', 'azure', 'gcp').required(),
    account_alias: Joi.string().max(100).optional(),
    credentials: Joi.object().required(),
  }),
  costFilter: Joi.object({
    start_date: Joi.string().isoDate().optional(),
    end_date: Joi.string().isoDate().optional(),
    cloud_provider: Joi.string().valid('aws', 'azure', 'gcp').optional(),
    account_id: Joi.string().optional(),
    service_name: Joi.string().optional(),
  }),
};

module.exports = { validate, schemas };
