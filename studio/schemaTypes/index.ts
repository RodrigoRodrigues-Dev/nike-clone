import { defineField, defineType } from 'sanity';
const str = (name: string, required = true) =>
  defineField({
    name,
    type: 'string',
    validation: (r) => (required ? r.required() : r)
  });
const stringArray = (name: string) =>
  defineField({ name, type: 'array', of: [{ type: 'string' }] });
const image = (name: string) =>
  defineField({
    name,
    type: 'url',
    validation: (r) => r.required().uri({ scheme: ['https'] })
  });
const imageArray = (name: string) =>
  defineField({
    name,
    type: 'array',
    of: [
      {
        type: 'url',
        validation: (r) => r.required().uri({ scheme: ['https'] })
      }
    ]
  });
const gallery = defineType({
  name: 'galleryVariant',
  type: 'object',
  fields: [image('thumbnail'), imageArray('gallery')]
});
const highlight = defineType({
  name: 'highlight',
  type: 'object',
  fields: [str('title'), str('text', false), image('image')]
});
const age = defineType({
  name: 'ageRange',
  type: 'object',
  fields: [
    defineField({
      name: 'min',
      type: 'number',
      validation: (r) => r.required().min(0)
    }),
    defineField({
      name: 'max',
      type: 'number',
      validation: (r) => r.required().min(0)
    })
  ]
});
const product = defineType({
  name: 'product',
  title: 'Produto demonstrativo',
  type: 'document',
  fields: [
    defineField({
      name: 'productId',
      type: 'number',
      validation: (r) => r.required().integer().positive()
    }),
    defineField({
      name: 'sortOrder',
      type: 'number',
      validation: (r) => r.required().integer().min(0)
    }),
    str('productName'),
    str('productDescription'),
    defineField({
      name: 'priceUSD',
      title: 'Preço USD registrado na captura histórica',
      type: 'number',
      validation: (r) => r.required().positive()
    }),
    str('brandName'),
    defineField({
      name: 'description',
      type: 'text',
      validation: (r) => r.required()
    }),
    stringArray('categories'),
    stringArray('promotionTags'),
    str('discountLabel', false),
    str('promoLabel', false),
    defineField({
      name: 'labels',
      type: 'object',
      fields: [str('ecoFriendly', false)]
    }),
    defineField({
      name: 'images',
      type: 'object',
      fields: [
        image('main'),
        imageArray('thumbnailImages'),
        defineField({
          name: 'additional',
          type: 'array',
          of: [{ type: 'galleryVariant' }],
          validation: (r) => r.required().min(1)
        })
      ]
    }),
    defineField({
      name: 'details',
      type: 'object',
      fields: [
        stringArray('sizes'),
        stringArray('availableColors'),
        str('colorDescription', false),
        str('styleCode', false),
        str('targetGender', false),
        str('kidGender', false),
        defineField({
          name: 'kidsAge',
          type: 'array',
          of: [{ type: 'ageRange' }]
        }),
        str('activityType', false),
        str('idealFor', false),
        defineField({
          name: 'highlight',
          type: 'array',
          of: [{ type: 'highlight' }]
        })
      ]
    }),
    defineField({
      name: 'recoveryStatus',
      type: 'string',
      readOnly: true,
      initialValue: 'reconstructed-demo',
      validation: (r) =>
        r
          .required()
          .custom(
            (value) =>
              value === 'reconstructed-demo' || 'Use reconstructed-demo'
          )
    }),
    defineField({
      name: 'sourceNote',
      type: 'text',
      validation: (r) => r.required()
    })
  ],
  preview: { select: { title: 'productName', subtitle: 'productDescription' } }
});
export const schemaTypes = [gallery, highlight, age, product];
