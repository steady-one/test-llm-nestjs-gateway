export default () => ({
  port: parseInt(process.env.PORT || '3000', 10),
  providers: {
    openai: {
      apiKey: process.env.OPENAI_API_KEY,
      baseUrl: 'https://api.openai.com/v1',
    },
    anthropic: {
      apiKey: process.env.ANTHROPIC_API_KEY,
      baseUrl: 'https://api.anthropic.com/v1',
    },
    google: {
      apiKey: process.env.GOOGLE_API_KEY,
      baseUrl: 'https://generativelanguage.googleapis.com/v1beta/openai',
    },
    xai: {
      apiKey: process.env.XAI_API_KEY,
      baseUrl: 'https://api.x.ai/v1',
    },
  },
});
