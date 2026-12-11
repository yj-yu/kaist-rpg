// Each route starts 12 m up the residential approach. Walk to its stored endpoint,
// then turn onto opposite sides of the same surveyed segment with the player input.
const runWalks = require("./daejeon-destination-walks");
const {walks} = require("../data/daejeon/station-junction-walk.json");

module.exports = options => runWalks({...options, walks, expectedCount: 2});
