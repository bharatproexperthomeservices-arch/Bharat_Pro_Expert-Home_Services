import { defineConfig } from 'tinacms'

// TinaCloud branch override is useful for branch-scoped preview tokens.
const branch =
  process.env.NEXT_PUBLIC_TINA_BRANCH ||
  process.env.NEXT_PUBLIC_VERCEL_GIT_COMMIT_REF ||
  process.env.VERCEL_GIT_COMMIT_REF ||
  process.env.HEAD ||
  process.env.GITHUB_HEAD_REF ||
  'main'

export default defineConfig({
  branch,
  clientId: process.env.NEXT_PUBLIC_TINA_CLIENT_ID || null,
  token: process.env.TINA_TOKEN || null,
  build: {
    outputFolder: 'admin',
    publicFolder: 'public',
  },
  media: {
    tina: {
      publicFolder: 'public',
      mediaRoot: 'uploads',
    },
  },
  schema: {
    collections: [
      {
        name: 'homepage',
        label: 'Homepage Editorial Content',
        path: 'public/content/pages',
        format: 'json',
        match: { include: 'home' },
        fields: [
          { type: 'string', name: 'brandTagline', label: 'Brand tagline' },
          {
            type: 'object',
            name: 'heroSlides',
            label: 'Hero slides',
            list: true,
            fields: [
              { type: 'string', name: 'id', label: 'Stable slide ID', required: true },
              { type: 'string', name: 'title', label: 'Heading', required: true, description: 'Editorial copy only. Do not add or change service prices here.' },
              { type: 'string', name: 'sub', label: 'Supporting text' },
              { type: 'string', name: 'emoji', label: 'Icon / emoji' },
              { type: 'string', name: 'g1', label: 'Gradient start colour' },
              { type: 'string', name: 'g2', label: 'Gradient end colour' },
              { type: 'string', name: 'cta', label: 'Button label' },
              {
                type: 'string',
                name: 'cat',
                label: 'Existing service category ID',
                options: [
                  { label: 'Home deep cleaning', value: 'deep' },
                  { label: 'Bathroom cleaning', value: 'bath' },
                  { label: 'Kitchen cleaning', value: 'kitchen' },
                  { label: 'Sofa and carpet', value: 'sofa' },
                  { label: 'Appliance cleaning', value: 'appl' },
                  { label: 'Floor and window', value: 'floor' },
                  { label: 'Fans and wardrobes', value: 'dust' },
                  { label: 'Move-in and special', value: 'special' },
                ],
              },
            ],
          },
          {
            type: 'object',
            name: 'howItWorks',
            label: 'How it works',
            list: true,
            fields: [
              { type: 'string', name: 'emoji', label: 'Icon / emoji' },
              { type: 'string', name: 'title', label: 'Title', required: true },
              { type: 'string', name: 'sub', label: 'Description' },
            ],
          },
          {
            type: 'object',
            name: 'trust',
            label: 'Trust highlights',
            list: true,
            fields: [
              { type: 'string', name: 'emoji', label: 'Icon / emoji' },
              { type: 'string', name: 'title', label: 'Title', required: true },
              { type: 'string', name: 'sub', label: 'Description' },
            ],
          },
          {
            type: 'object',
            name: 'faqs',
            label: 'Homepage FAQs',
            list: true,
            fields: [
              { type: 'string', name: 'q', label: 'Question', required: true },
              { type: 'string', name: 'a', label: 'Answer', required: true },
            ],
          },
          { type: 'string', name: 'seoTitle', label: 'SEO title' },
          { type: 'string', name: 'seoDescription', label: 'SEO description', ui: { component: 'textarea' } },
        ],
      },
    ],
  },
})
