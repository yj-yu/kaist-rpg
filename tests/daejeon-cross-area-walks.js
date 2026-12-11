const runWalks = require("./daejeon-destination-walks");
const {walks} = require("../content/daejeon/cross-area-walks.json");

module.exports = options => runWalks({...options, walks, expectedCount: 4, entry: walks[0]});
