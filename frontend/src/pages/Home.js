import React, { useEffect, useState } from "react";
import "./Home.css";
import Search from "../components/Search";
import { fetchSources } from "../api";
const Home = () => {
  const [images, setImages] = useState([]);
  const [sources, setSources] = useState([]);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [expanded, setExpanded] = useState({});
  const [selectedIndex, setSelectedInddex] = useState(null);
  const [rotation, setRotation] = useState(0);
  const [lastQuery, setLastQuery] = useState("");

  // Define the loadSources function
  const loadSources = async () => {
    setLoading(true);
    const res = await fetchSources(page, 20);
    setSources((prev) => {
      const updated = [...prev, ...res.data];

      if (res.total && updated.length >= res.total) {
        setHasMore(false);
      }

      return updated;
    });

    const formatted = res.data.map((item) => ({
      nasaId: item.id,
      title: item.name,
      date: item.launch_date,
      description: item.description,
      imageUrl: item.image_url,
      status: item.status,
    }));
    setSources((prev) => (page === 1 ? formatted : [...prev, ...formatted]));
    setLoading(false);
    console.log(res.data, res.total);
  };

  // Call loadSources when page changes
  useEffect(() => {
    loadSources();
  }, [page]);

  // Infinite scroll
  useEffect(() => {
    const handleScroll = () => {
      if (
        window.innerHeight + window.scrollY >=
          document.body.offsetHeight - 500 &&
        !loading &&
        hasMore
      ) {
        setPage((prev) => prev + 1);
      }
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, [loading, hasMore]);

  // Toggle expanded description
  const toggleExpand = (id) => {
    setExpanded((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  // Format date
  const formatDate = (dateStr) => {
    if (!dateStr) return "";
    const date = new Date(dateStr);
    if (isNaN(date)) return "";

    // Invalid date
    return date.toLocaleDateString("en-US", {
      month: "long",
      day: "numeric",
      year: "numeric",
    });
  };

  const openImage = (index) => {
    setSelectedInddex(index);
    setRotation(0);
  };

  const closeImage = () => setSelectedInddex(null);
  const showPrev = () => setSelectedInddex((i) => (i > 0 ? i - 1 : i));
  const showNext = (arrLength) =>
    setSelectedInddex((i) => (i < arrLength - 1 ? i + 1 : 1));
  const rotateImage = () => {
    setRotation((prev) => prev + 90);
  };
  const allItems = images.length > 0 ? images : sources;

  return (
    <div className="page">
      <Search
        onResults={(newItems, query) => {
          setImages(newItems);
          setLastQuery(query);
        }}
      />
      {/* <div className="right-grid-container">
        {(images.length > 0 ? images : sources).map((r, idx) => (
          <div key={`${r.nasaId}- ${idx}`} className="image-card">
            {r.imageUrl && (
              <img
                src={r.imageUrl}
                alt={r.title || r.name}
                onClick={() => openImage(idx)}
                className="clickable-img"
              />
            )}
            <div className="card-header">
              <span className="card-name">{r.title || r.name}</span>
              {r.status && <span className="card-status">{r.status}</span>}
            </div>
            <div className="card-date">
              {formatDate(r.date || r.launch_date)}
            </div>
            {r.description && (
              <div className="card-description">
                {expanded[r.nasaId]
                  ? r.description
                  : `${r.description.slice(0, 100)}...`}

                {r.description.length > 100 && (
                  <button
                    className="expand-btn"
                    onClick={() => toggleExpand(r.nasaId)}
                  >
                    {expanded[r.nasaId] ? "Collapse" : "Expand"}
                  </button>
                )}
              </div>
            )}
          </div>
        ))}
      </div>
      {!loading && images.length === 0 && lastQuery && (
        <p className="no-results">
          🚫 No results found for "<strong>{lastQuery}</strong>"
        </p>
      )} */}
      {!loading && lastQuery && images.length === 0 && (
        <p className="no-results">
          🚫 No results found for "<strong>{lastQuery}</strong>"
        </p>
      )}
      <div className="right-grid-container">
        {lastQuery
          ? images.map((r, idx) => (
              <div key={`${r.nasaId}-${idx}`} className="image-card">
                {r.imageUrl && (
                  <img
                    src={r.imageUrl}
                    alt={r.title || r.name}
                    onClick={() => openImage(idx)}
                    className="clickable-img"
                  />
                )}
                <div className="card-header">
                  <span className="card-name">{r.title || r.name}</span>
                  {r.status && <span className="card-status">{r.status}</span>}
                </div>
                <div className="card-date">
                  {formatDate(r.date || r.launch_date)}
                </div>
                {r.description && (
                  <div className="card-description">
                    {expanded[r.nasaId]
                      ? r.description
                      : `${r.description.slice(0, 100)}...`}

                    {r.description.length > 100 && (
                      <button
                        className="expand-btn"
                        onClick={() => toggleExpand(r.nasaId)}
                      >
                        {expanded[r.nasaId] ? "Collapse" : "Expand"}
                      </button>
                    )}
                  </div>
                )}
              </div>
            ))
          : sources.map((r, idx) => (
              <div key={`${r.nasaId}-${idx}`} className="image-card">
                {r.imageUrl && (
                  <img
                    src={r.imageUrl}
                    alt={r.title || r.name}
                    onClick={() => openImage(idx)}
                    className="clickable-img"
                  />
                )}
                <div className="card-header">
                  <span className="card-name">{r.title || r.name}</span>
                  {r.status && <span className="card-status">{r.status}</span>}
                </div>
                <div className="card-date">
                  {formatDate(r.date || r.launch_date)}
                </div>
                {r.description && (
                  <div className="card-description">
                    {expanded[r.nasaId]
                      ? r.description
                      : `${r.description.slice(0, 100)}...`}

                    {r.description.length > 100 && (
                      <button
                        className="expand-btn"
                        onClick={() => toggleExpand(r.nasaId)}
                      >
                        {expanded[r.nasaId] ? "Collapse" : "Expand"}
                      </button>
                    )}
                  </div>
                )}
              </div>
            ))}
      </div>

      {loading && <p>Loading...</p>}
      {/* <div className="pagination">
        <button
          disabled={page === 1}
          onClick={() => handlePageChange(page - 1)}
        >
          Prev
        </button>

        <span>Page {page}</span>

        <button
          disabled={total && page * pageSize >= total}
          onClick={() => handlePageChange(page + 1)}
        >
          Next
        </button>
      </div> */}

      {selectedIndex !== null && (
        <div className="fullscreen-overlay" onClick={closeImage}>
          <button
            className="nav-btn left"
            title="Previous"
            onClick={(e) => {
              e.stopPropagation();
              showPrev();
              setRotation(0);
            }}
          >
            ‹
          </button>
          <img
            src={allItems[selectedIndex].imageUrl}
            alt={allItems[selectedIndex].title}
            className="fullscreen-img"
            style={{ transform: `rotate(${rotation}deg)` }}
            title="Click to rotate"
            onClick={(e) => {
              e.stopPropagation();
              rotateImage();
              console.log("rotation");
            }}
          />
          <button
            className="nav-btn right"
            title="Next"
            onClick={(e) => {
              e.stopPropagation();
              showNext(allItems.length);
              setRotation(0);
            }}
          >
            ›
          </button>
          <button
            className="close-btn"
            onClick={(e) => {
              e.stopPropagation();
              closeImage();
            }}
          >
            ✕
          </button>
        </div>
      )}
    </div>
  );
};
export default Home;
