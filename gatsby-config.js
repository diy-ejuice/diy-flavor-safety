// Gatsby loads this file directly, so use it to hand off to ts-node.
require('ts-node/register');

module.exports = require('./gatsby/config').default;
