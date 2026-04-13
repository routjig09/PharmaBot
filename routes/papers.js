const axios = require('axios');

module.exports = async function getPapers(query) {
  try {
    const response = await axios.get(
      `https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esearch.fcgi`,
      {
        params: {
          db: "pubmed",
          term: query,
          retmode: "json",
          retmax: 5
        }
      }
    );

    const ids = response.data.esearchresult.idlist;

    return ids.map(id => ({
      paper_id: id,
      link: `https://pubmed.ncbi.nlm.nih.gov/${id}/`
    }));

  } catch (err) {
    return [{ error: "No research papers found" }];
  }
};