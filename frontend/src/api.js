export const fetchSources = async (page = 1, limit = 20) => {
  try {
    const res = await fetch(
      `http://127.0.0.1:5000/api/sources?page=${page}&limit=${limit}`
    );
    if (!res.ok) {
      throw new Error("Failed to fetch sources");
    }
    const data = await res.json();
    return {
      data: data.data,
      total: data.total,
    };
  } catch (error) {
    console.error("Error fetching sources:", error);
    return { data: [], total: 0 };
  }
};

//Nasa images search
export const fetchNasaImages = async (query, page = 1) => {
  try {
    const res = await fetch(
      `https://images-api.nasa.gov/search?q=${encodeURIComponent(
        query
      )}&page=${page}`
    );
    if (!res.ok) {
      throw new Error("Failed to fetch NASA images");
    }

    const data = await res.json();
    const items = data.collection.items.map((item) => ({
      title: item.data[0].title,
      description: item.data[0].description,
      date: item.data[0].date_created,
      nasaId: item.data[0].nasa_id,
      imageUrl: item.links && item.links[0] ? item.links[0].href : null,
    }));
    const total = data.collection.metadata?.total_hits || null;

    return { items, total };
  } catch (error) {
    console.error("Error fetching NASA images:", error);
    return { items: [], total: 0 };
  }
};
