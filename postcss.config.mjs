const config = {
  plugins: [
    '@tailwindcss/postcss',
    'autoprefixer',
    [
      'postcss-preset-env',
      {
        stage: 3,
        features: {
          'oklab-function': false,
        },
        preserve: true,
      },
    ],
  ],
};

export default config;
