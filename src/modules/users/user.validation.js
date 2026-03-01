const { z } = require('zod');

const updateMeSchema = z.object({
  body: z.object({
    fullName: z.string().min(2).optional(),
    phone: z.string().optional(),
    location: z
      .object({ lat: z.number(), lng: z.number() })
      .optional(),
  }),
  query: z.object({}).optional(),
  params: z.object({}).optional(),
});

const medicalProfileSchema = z.object({
  body: z.object({
    bloodGroup: z.string().optional(),
    allergies: z.array(z.string()).optional(),
    medications: z.array(z.string()).optional(),
    conditions: z.array(z.string()).optional(),
    emergencyContacts: z
      .array(
        z.object({
          name: z.string(),
          relation: z.string(),
          phone: z.string(),
        }),
      )
      .optional(),
    insuranceInfo: z.string().optional(),
    notes: z.string().optional(),
  }),
  query: z.object({}).optional(),
  params: z.object({}).optional(),
});

module.exports = { updateMeSchema, medicalProfileSchema };
