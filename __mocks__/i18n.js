const i18n = {
  t: (key) => key,
  language: 'en',
  changeLanguage: jest.fn(() => Promise.resolve()),
  use: jest.fn().mockReturnThis(),
  init: jest.fn(() => Promise.resolve()),
};

module.exports = i18n;
module.exports.default = i18n;
