const axios = require('axios');

module.exports = async function getDrug(name) {
  try {
    const response = await axios.get(
      `https://api.fda.gov/drug/label.json?search=${name}&limit=1`
    );

    const drug = response.data.results[0];

    return {
      name: name,
      purpose: drug.purpose?.[0] || "N/A",
      usage: drug.indications_and_usage?.[0] || "N/A",
      warnings: drug.warnings?.[0] || "N/A"
    };

  } catch (err) {
    return { error: "No drug info found" };
  }
};