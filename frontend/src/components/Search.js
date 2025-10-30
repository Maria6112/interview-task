import React, { useState, useEffect } from "react";
import "./Search.css";
import logo from "../logo.png";
import { fetchSources, fetchNasaImages } from "../api";
import { FaSearch } from "react-icons/fa";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faTrashCan } from "@fortawesome/free-regular-svg-icons";
const Search = ({ onResults }) => {
  const [items, setItems] = useState([]);
  const [total, setTotal] = useState(null);
  const [hasMore, setHasMore] = useState(true);
  const [query, setQuery] = useState("");
  const [history, setHistory] = useState([]);
  const [page, setPage] = useState(1);
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  //   const [pageSize] = useState(50);

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  useEffect(() => {
    const storedHistory = localStorage.getItem("searchHistory");
    if (storedHistory) {
      setHistory(JSON.parse(storedHistory));
    }
  }, []);

  const saveHistory = (entry) => {
    setHistory((prev) => {
      const filtered = prev.filter((h) => h.query !== entry.query);
      const newHistory = [entry, ...filtered];
      localStorage.setItem("searchHistory", JSON.stringify(newHistory));
      return newHistory;
    });
  };

  const handleSearch = async () => {
    if (!query.trim()) {
      window.location.reload();
      return;
    }
    setPage(1);
    setHasMore(true);

    const { items: newItems, total } = await fetchNasaImages(query, 1);

    setItems(newItems);
    setTotal(total);
    console.log(`🔎 Найдено результатов по запросу "${query}": ${total}`);
    console.log(`📥 Загружено: ${newItems.length} из ${total}`);

    onResults(newItems, query);

    saveHistory({ query, items: newItems });
    setQuery("");
  };

  const loadMore = async () => {
    if (!query || !hasMore) return;
    const { items: newItems, total } = await fetchNasaImages(query, page);
    if (total) setTotal(total);
    setItems((prev) => {
      const updated = [...prev, ...newItems];
      console.log(`📥 Загружено: ${updated.length} из ${total}`);
      if (total && updated.length >= total) {
        setHasMore(false);
      }
      return updated;
    });
    setPage((prev) => prev + 1);
  };

  const handleHistoryClick = (entry) => {
    setItems(entry.items);
    setQuery(entry.query);
    onResults(entry.items, entry.query);
  };

  const handleDeleteHistory = (idx) => {
    setHistory((prev) => {
      const newHistory = prev.filter((_, i) => i !== idx);
      localStorage.setItem("searchHistory", JSON.stringify(newHistory));
      window.dispatchEvent(new Event("searchHistoryUpdated"));
      return newHistory;
    });
  };

  return (
    <div className={`sidebar ${isMobile ? "mobile" : ""}`}>
      <div className="sidebar-header">
        <img src={logo} alt="logo-nasa" />
        <h1>NASA Space Images</h1>
      </div>

      <div className="sidebar-top">
        <div className="search-box">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search..."
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                handleSearch();
              }
            }}
          />
          <button onClick={handleSearch}>
            <FaSearch />
          </button>
        </div>
      </div>

      {isMobile ? (
        <>
          <button
            className="collapse-btn"
            onClick={() => setIsHistoryOpen(!isHistoryOpen)}
          >
            {isHistoryOpen ? "Hide history" : "Show history"}
          </button>
          {isHistoryOpen && (
            <div className="sidebar-bottom">
              <h3>Search History</h3>
              <ul>
                {history.map((entry, idx) => (
                  <li key={idx} className="history-item">
                    <span
                      onClick={() => handleHistoryClick(entry)}
                      style={{ cursor: "pointer" }}
                      className="history-query"
                    >
                      {entry.query}
                    </span>
                    <button
                      className="delete-btn"
                      onClick={() => handleDeleteHistory(idx)}
                      title="Delete from history"
                    >
                      <FontAwesomeIcon icon={faTrashCan} />
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </>
      ) : (
        <div className="sidebar-bottom">
          <h3>Search History</h3>
          <ul>
            {history.map((entry, idx) => (
              <li key={idx} className="history-item">
                <span
                  onClick={() => handleHistoryClick(entry)}
                  style={{ cursor: "pointer" }}
                  className="history-query"
                >
                  {entry.query}
                </span>
                <button
                  className="delete-btn"
                  onClick={() => handleDeleteHistory(idx)}
                  title="Delete from history"
                >
                  <FontAwesomeIcon icon={faTrashCan} />
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};

export default Search;
