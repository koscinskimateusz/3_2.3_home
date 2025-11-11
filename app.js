const { useState, useEffect, useRef } = React;

const NOAA_API_BASE = 'https://www.ncei.noaa.gov/cdo-web/api/v2';
const ENDPOINT = '/data';

const QUERY_TEMPLATES = [
  {
    name: 'Daily summaries for NC (ZIP code)',
    params: {
      datasetid: 'GHCND',
      locationid: 'ZIP:28801',
      datatypeid: 'TAVG',
      startdate: '2010-05-01',
      enddate: '2010-05-31',
      limit: '25'
    }
  },
  {
    name: 'Temperature data for specific station',
    params: {
      datasetid: 'GHCND',
      stationid: 'GHCND:USC00010008',
      datatypeid: 'TMAX',
      startdate: '2010-05-01',
      enddate: '2010-05-31',
      limit: '25'
    }
  },
  {
    name: 'Precipitation data for date range',
    params: {
      datasetid: 'GHCND',
      stationid: 'GHCND:USC00010008',
      datatypeid: 'PRCP',
      startdate: '2010-05-01',
      enddate: '2010-05-31',
      limit: '25'
    }
  }
];

// LoginForm Component
const LoginForm = ({ onLogin, isLoading, error }) => {
  const [token, setToken] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (token.trim()) {
      onLogin(token.trim());
    }
  };

  return (
    <div className="login-container">
      <div className="login-card">
        <h1 className="login-title">NOAA Climate Data Explorer</h1>
        <p className="login-subtitle">Zaawansowany klient dla NOAA API /data endpoint</p>
        
        {error && <ErrorMessage message={error} />}
        
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="token" className="form-label">API Token</label>
            <input
              id="token"
              type="text"
              className="form-input"
              placeholder="Wprowadź swój token API NOAA"
              value={token}
              onChange={(e) => setToken(e.target.value)}
              disabled={isLoading}
            />
            <p className="form-hint">
              Pobierz token z{' '}
              <a href="https://www.ncdc.noaa.gov/cdo-web/token" target="_blank" rel="noopener noreferrer">
                https://www.ncdc.noaa.gov/cdo-web/token
              </a>
            </p>
          </div>
          
          <button type="submit" className="btn" disabled={isLoading || !token.trim()}>
            {isLoading ? 'Logowanie...' : 'Sign In'}
          </button>
        </form>
      </div>
    </div>
  );
};

// ErrorMessage Component
const ErrorMessage = ({ message }) => {
  if (!message) return null;
  return (
    <div className="error-message">
      <strong>Błąd:</strong> {message}
    </div>
  );
};

// LoadingSpinner Component
const LoadingSpinner = () => {
  return (
    <div className="loading-container">
      <div className="spinner"></div>
      <p style={{marginTop: 'var(--space-16)', color: 'var(--color-text-secondary)'}}>Pobieranie danych...</p>
    </div>
  );
};

// TemplateSelector Component
const TemplateSelector = ({ onTemplateSelect }) => {
  return (
    <div className="template-selector">
      <h3 className="filter-title">Szablony zapytań</h3>
      <div className="template-buttons">
        {QUERY_TEMPLATES.map((template, index) => (
          <button
            key={index}
            className="btn btn-small btn-secondary"
            onClick={() => onTemplateSelect(template.params)}
          >
            {template.name}
          </button>
        ))}
      </div>
    </div>
  );
};

// ParametersPanel Component
const ParametersPanel = ({ filters, onFilterChange, validationErrors }) => {
  return (
    <div className="filter-panel">
      <h3 className="filter-title">Parametry</h3>
      
      <div className="params-section">
        <h4 className="params-subtitle">Wymagane parametry</h4>
        <div className="filter-grid">
          <div className="form-group">
            <label htmlFor="datasetid" className="form-label">
              Dataset ID <span className="required">*</span>
              <span className="tooltip-icon" title="np. GHCND, GSOM, PRECIP_15">ⓘ</span>
            </label>
            <input
              id="datasetid"
              type="text"
              className={`form-input ${validationErrors.datasetid ? 'input-error' : ''}`}
              placeholder="np. GHCND"
              value={filters.datasetid || ''}
              onChange={(e) => onFilterChange('datasetid', e.target.value)}
            />
            {validationErrors.datasetid && <span className="error-text">{validationErrors.datasetid}</span>}
          </div>
          
          <div className="form-group">
            <label htmlFor="startdate" className="form-label">
              Start Date <span className="required">*</span>
            </label>
            <input
              id="startdate"
              type="date"
              className={`form-input ${validationErrors.startdate ? 'input-error' : ''}`}
              value={filters.startdate || ''}
              onChange={(e) => onFilterChange('startdate', e.target.value)}
            />
            {validationErrors.startdate && <span className="error-text">{validationErrors.startdate}</span>}
          </div>
          
          <div className="form-group">
            <label htmlFor="enddate" className="form-label">
              End Date <span className="required">*</span>
            </label>
            <input
              id="enddate"
              type="date"
              className={`form-input ${validationErrors.enddate ? 'input-error' : ''}`}
              value={filters.enddate || ''}
              onChange={(e) => onFilterChange('enddate', e.target.value)}
            />
            {validationErrors.enddate && <span className="error-text">{validationErrors.enddate}</span>}
          </div>
        </div>
      </div>
      
      <div className="params-section">
        <h4 className="params-subtitle">Opcjonalne parametry</h4>
        <div className="filter-grid">
          <div className="form-group">
            <label htmlFor="datatypeid" className="form-label">
              Data Type ID
              <span className="tooltip-icon" title="np. TAVG, TOBS, PRCP, SNOW, TMAX, TMIN">ⓘ</span>
            </label>
            <input
              id="datatypeid"
              type="text"
              className="form-input"
              placeholder="np. TAVG"
              value={filters.datatypeid || ''}
              onChange={(e) => onFilterChange('datatypeid', e.target.value)}
            />
          </div>
          
          <div className="form-group">
            <label htmlFor="locationid" className="form-label">
              Location ID
              <span className="tooltip-icon" title="np. ZIP:28801, FIPS:37, CITY:Durham">ⓘ</span>
            </label>
            <input
              id="locationid"
              type="text"
              className="form-input"
              placeholder="np. ZIP:28801"
              value={filters.locationid || ''}
              onChange={(e) => onFilterChange('locationid', e.target.value)}
            />
          </div>
          
          <div className="form-group">
            <label htmlFor="stationid" className="form-label">
              Station ID
              <span className="tooltip-icon" title="np. GHCND:USC00010008, COOP:310090">ⓘ</span>
            </label>
            <input
              id="stationid"
              type="text"
              className="form-input"
              placeholder="np. GHCND:USC00010008"
              value={filters.stationid || ''}
              onChange={(e) => onFilterChange('stationid', e.target.value)}
            />
          </div>
          
          <div className="form-group">
            <label htmlFor="units" className="form-label">Units</label>
            <select
              id="units"
              className="form-input"
              value={filters.units || 'standard'}
              onChange={(e) => onFilterChange('units', e.target.value)}
            >
              <option value="standard">Standard</option>
              <option value="metric">Metric</option>
            </select>
          </div>
          
          <div className="form-group">
            <label htmlFor="sortfield" className="form-label">Sort Field</label>
            <select
              id="sortfield"
              className="form-input"
              value={filters.sortfield || ''}
              onChange={(e) => onFilterChange('sortfield', e.target.value)}
            >
              <option value="">Brak</option>
              <option value="id">ID</option>
              <option value="name">Name</option>
              <option value="mindate">Min Date</option>
              <option value="maxdate">Max Date</option>
              <option value="datacoverage">Data Coverage</option>
            </select>
          </div>
          
          <div className="form-group">
            <label htmlFor="sortorder" className="form-label">Sort Order</label>
            <select
              id="sortorder"
              className="form-input"
              value={filters.sortorder || 'asc'}
              onChange={(e) => onFilterChange('sortorder', e.target.value)}
            >
              <option value="asc">Ascending</option>
              <option value="desc">Descending</option>
            </select>
          </div>
          
          <div className="form-group">
            <label htmlFor="limit" className="form-label">
              Limit
              <span className="tooltip-icon" title="25-1000, domyślnie 25">ⓘ</span>
            </label>
            <input
              id="limit"
              type="number"
              className={`form-input ${validationErrors.limit ? 'input-error' : ''}`}
              placeholder="25"
              min="25"
              max="1000"
              value={filters.limit || ''}
              onChange={(e) => onFilterChange('limit', e.target.value)}
            />
            {validationErrors.limit && <span className="error-text">{validationErrors.limit}</span>}
          </div>
          
          <div className="form-group">
            <label htmlFor="offset" className="form-label">Offset</label>
            <input
              id="offset"
              type="number"
              className="form-input"
              placeholder="0"
              min="0"
              value={filters.offset || ''}
              onChange={(e) => onFilterChange('offset', e.target.value)}
            />
          </div>
          
          <div className="form-group">
            <label className="checkbox-label">
              <input
                type="checkbox"
                checked={filters.includemetadata !== false}
                onChange={(e) => onFilterChange('includemetadata', e.target.checked)}
              />
              <span>Include Metadata</span>
            </label>
          </div>
        </div>
      </div>
    </div>
  );
};

// URLPreview Component
const URLPreview = ({ url, token, onCopyURL, onCopyCURL }) => {
  const [urlCopied, setUrlCopied] = useState(false);
  const [curlCopied, setCurlCopied] = useState(false);

  const handleCopyURL = () => {
    navigator.clipboard.writeText(url);
    setUrlCopied(true);
    setTimeout(() => setUrlCopied(false), 2000);
  };

  const handleCopyCURL = () => {
    const curlCommand = `curl -H "token:${token}" "${url}"`;
    navigator.clipboard.writeText(curlCommand);
    setCurlCopied(true);
    setTimeout(() => setCurlCopied(false), 2000);
  };

  return (
    <div className="url-preview">
      <h3 className="filter-title">Podgląd zapytania</h3>
      <div className="url-box">
        <code className="url-text">{url}</code>
      </div>
      <div className="url-actions">
        <button className="btn btn-small btn-secondary" onClick={handleCopyURL}>
          {urlCopied ? '✓ Skopiowano URL' : 'Copy URL'}
        </button>
        <button className="btn btn-small btn-secondary" onClick={handleCopyCURL}>
          {curlCopied ? '✓ Skopiowano cURL' : 'Copy cURL'}
        </button>
      </div>
    </div>
  );
};

// DataTable Component
const DataTable = ({ data, metadata, onLoadMore, hasMore, isLoadingMore }) => {
  const [sortColumn, setSortColumn] = useState(null);
  const [sortDirection, setSortDirection] = useState('asc');

  if (!data || data.length === 0) {
    return (
      <div className="table-container">
        <div className="no-results">Brak wyników. Ustaw parametry i kliknij "Fetch Data".</div>
      </div>
    );
  }

  const columns = Object.keys(data[0]);
  
  const handleSort = (column) => {
    if (sortColumn === column) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortColumn(column);
      setSortDirection('asc');
    }
  };

  const sortedData = [...data].sort((a, b) => {
    if (!sortColumn) return 0;
    const aVal = a[sortColumn];
    const bVal = b[sortColumn];
    if (aVal === bVal) return 0;
    const comparison = aVal > bVal ? 1 : -1;
    return sortDirection === 'asc' ? comparison : -comparison;
  });

  const highlightColumns = ['datatype', 'date', 'value', 'attributes'];

  return (
    <div className="table-container">
      {metadata && metadata.resultset && (
        <div className="metadata">
          <span><strong>Pobrane rekordy:</strong> {data.length}</span>
          <span><strong>Limit:</strong> {metadata.resultset.limit}</span>
          <span><strong>Offset:</strong> {metadata.resultset.offset}</span>
          <span><strong>Dostępne:</strong> {metadata.resultset.count || data.length}</span>
        </div>
      )}
      <div className="table-wrapper">
        <table className="stations-table">
          <thead>
            <tr>
              {columns.map(col => (
                <th 
                  key={col} 
                  onClick={() => handleSort(col)}
                  className={highlightColumns.includes(col) ? 'highlight-column' : ''}
                >
                  {col}
                  {sortColumn === col && (
                    <span className="sort-indicator">
                      {sortDirection === 'asc' ? ' ▲' : ' ▼'}
                    </span>
                  )}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {sortedData.map((row, index) => (
              <tr key={index}>
                {columns.map(col => (
                  <td 
                    key={col}
                    className={highlightColumns.includes(col) ? 'highlight-column' : ''}
                  >
                    {typeof row[col] === 'object' ? JSON.stringify(row[col]) : (row[col] || 'N/A')}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {hasMore && (
        <div className="load-more">
          <button 
            className="btn btn-secondary" 
            onClick={onLoadMore}
            disabled={isLoadingMore}
          >
            {isLoadingMore ? 'Ładowanie...' : 'Pobierz więcej (Load More)'}
          </button>
        </div>
      )}
    </div>
  );
};

// RawJSON Modal Component
const RawJSON = ({ data }) => {
  const [showJSON, setShowJSON] = useState(false);
  const [copied, setCopied] = useState(false);

  const copyJSON = () => {
    navigator.clipboard.writeText(JSON.stringify(data, null, 2));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (!data) return null;

  return (
    <>
      <button 
        className="btn btn-small btn-secondary" 
        onClick={() => setShowJSON(true)}
      >
        Show Raw JSON
      </button>
      
      {showJSON && (
        <div className="modal-overlay" onClick={() => setShowJSON(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Raw JSON Response</h3>
              <button className="modal-close" onClick={() => setShowJSON(false)}>×</button>
            </div>
            <div className="modal-body">
              <pre className="json-content">{JSON.stringify(data, null, 2)}</pre>
            </div>
            <div className="modal-footer">
              <button className="btn btn-small btn-secondary" onClick={copyJSON}>
                {copied ? '✓ Skopiowano' : 'Copy JSON'}
              </button>
              <button className="btn btn-small" onClick={() => setShowJSON(false)}>
                Zamknij
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

// QueryHistory Component
const QueryHistory = ({ history, onLoadQuery }) => {
  if (!history || history.length === 0) return null;

  return (
    <div className="query-history">
      <h3 className="filter-title">Historia zapytań</h3>
      <div className="history-list">
        {history.map((item, index) => (
          <div key={index} className="history-item">
            <div className="history-info">
              <span className="history-time">{item.timestamp}</span>
              <span className="history-params">{item.summary}</span>
            </div>
            <button 
              className="btn btn-small btn-secondary"
              onClick={() => onLoadQuery(item.params)}
            >
              Załaduj
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

// RequestCounter Component
const RequestCounter = ({ count }) => {
  return (
    <div className="request-counter">
      <span>Żądania: {count} / 10000 dziennie</span>
      <span className="counter-hint">Limit: 5 req/s, 10000/dzień</span>
    </div>
  );
};

// Main App Component
const App = () => {
  const [token, setToken] = useState(null);
  const [filters, setFilters] = useState({
    units: 'standard',
    sortorder: 'asc',
    limit: '25',
    offset: '0',
    includemetadata: true
  });
  const [data, setData] = useState(null);
  const [allData, setAllData] = useState([]);
  const [metadata, setMetadata] = useState(null);
  const [rawResponse, setRawResponse] = useState(null);
  const [requestUrl, setRequestUrl] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [error, setError] = useState(null);
  const [validationErrors, setValidationErrors] = useState({});
  const [requestCount, setRequestCount] = useState(0);
  const [queryHistory, setQueryHistory] = useState([]);
  const debounceTimer = useRef(null);

  // Build URL with filters
  const buildURL = (filterParams) => {
    const params = new URLSearchParams();
    
    Object.keys(filterParams).forEach(key => {
      const value = filterParams[key];
      if (value !== '' && value !== null && value !== undefined) {
        if (key === 'includemetadata') {
          params.append(key, value ? 'true' : 'false');
        } else {
          params.append(key, value);
        }
      }
    });
    
    const url = `${NOAA_API_BASE}${ENDPOINT}${params.toString() ? '?' + params.toString() : ''}`;
    return url;
  };

  // Validate parameters
  const validateParameters = (filterParams) => {
    const errors = {};
    
    // Required fields
    if (!filterParams.datasetid || filterParams.datasetid.trim() === '') {
      errors.datasetid = 'Dataset ID jest wymagane';
    }
    if (!filterParams.startdate || filterParams.startdate.trim() === '') {
      errors.startdate = 'Start Date jest wymagane';
    }
    if (!filterParams.enddate || filterParams.enddate.trim() === '') {
      errors.enddate = 'End Date jest wymagane';
    }
    
    // Date validation
    if (filterParams.startdate && filterParams.enddate) {
      const start = new Date(filterParams.startdate);
      const end = new Date(filterParams.enddate);
      if (start > end) {
        errors.enddate = 'End Date musi być po Start Date';
      }
    }
    
    // Limit validation
    if (filterParams.limit) {
      const limit = parseInt(filterParams.limit);
      if (isNaN(limit) || limit < 25 || limit > 1000) {
        errors.limit = 'Limit musi być między 25 a 1000';
      }
    }
    
    return errors;
  };

  // Save to history
  const saveToHistory = (params, url) => {
    const timestamp = new Date().toLocaleString('pl-PL');
    const summary = `${params.datasetid} | ${params.startdate} - ${params.enddate}`;
    
    const historyItem = {
      timestamp,
      summary,
      params,
      url
    };
    
    setQueryHistory(prev => [historyItem, ...prev.slice(0, 4)]);
  };

  // Fetch data from NOAA API
  const fetchData = async (append = false) => {
    if (append) {
      setIsLoadingMore(true);
    } else {
      setIsLoading(true);
      setAllData([]);
    }
    setError(null);

    // Validate parameters
    const errors = validateParameters(filters);
    setValidationErrors(errors);
    
    if (Object.keys(errors).length > 0) {
      setError('Proszę poprawić błędy walidacji');
      setIsLoading(false);
      setIsLoadingMore(false);
      return;
    }

    try {
      const url = buildURL(filters);
      setRequestUrl(url);
      
      const response = await fetch(url, {
        headers: {
          'token': token
        }
      });

      setRequestCount(prev => prev + 1);

      if (!response.ok) {
        if (response.status === 400) {
          const errorData = await response.json().catch(() => null);
          throw new Error(`Nieprawidłowe parametry żądania: ${errorData?.message || 'Sprawdź filtry'}`);
        } else if (response.status === 401) {
          throw new Error('Nieautoryzowany. Sprawdź swój token API.');
        } else if (response.status === 429) {
          throw new Error('Przekroczono limit żądań (5 req/s lub 10000/dzień). Spróbuj ponownie za chwilę.');
        } else if (response.status === 500) {
          throw new Error('Błąd serwera NOAA. Spróbuj ponownie później.');
        } else {
          throw new Error(`Błąd API: ${response.status}`);
        }
      }

      const responseData = await response.json();
      setRawResponse(responseData);
      
      if (responseData.results && responseData.results.length > 0) {
        const newData = append ? [...allData, ...responseData.results] : responseData.results;
        setData(responseData.results);
        setAllData(newData);
        setMetadata(responseData.metadata || responseData);
        
        if (!append) {
          saveToHistory(filters, url);
        }
      } else if (responseData.results && responseData.results.length === 0) {
        setData([]);
        setAllData([]);
        setMetadata(responseData.metadata || responseData);
        setError('Brak wyników dla podanych parametrów. Spróbuj zmienić filtry.');
      } else {
        setData([responseData]);
        setAllData([responseData]);
        setMetadata(null);
      }
    } catch (err) {
      if (err.message.includes('Failed to fetch')) {
        setError('Błąd sieci: Nie można połączyć się z API NOAA. Uwaga: API NOAA może nie obsługiwać żądań CORS z przeglądarki. Rozważ użycie proxy lub narzędzia backend.');
      } else {
        setError(err.message);
      }
      setData([]);
      setAllData([]);
      setMetadata(null);
    } finally {
      setIsLoading(false);
      setIsLoadingMore(false);
    }
  };

  // Load more data
  const loadMore = () => {
    const currentOffset = parseInt(filters.offset || 0);
    const limit = parseInt(filters.limit || 25);
    const newOffset = currentOffset + limit;
    
    setFilters(prev => ({
      ...prev,
      offset: newOffset.toString()
    }));
    
    // Fetch will be triggered by useEffect
    setTimeout(() => fetchData(true), 100);
  };

  // Handle login
  const handleLogin = (apiToken) => {
    setToken(apiToken);
    setError(null);
  };

  // Handle logout
  const handleLogout = () => {
    setToken(null);
    setData(null);
    setAllData([]);
    setMetadata(null);
    setRawResponse(null);
    setError(null);
    setValidationErrors({});
    setFilters({
      units: 'standard',
      sortorder: 'asc',
      limit: '25',
      offset: '0',
      includemetadata: true
    });
    setRequestCount(0);
    setQueryHistory([]);
  };

  // Handle filter change with debouncing for URL preview
  const handleFilterChange = (filterName, value) => {
    setFilters(prev => ({
      ...prev,
      [filterName]: value
    }));
    
    // Clear validation error for this field
    if (validationErrors[filterName]) {
      setValidationErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[filterName];
        return newErrors;
      });
    }
    
    // Debounce URL update
    if (debounceTimer.current) {
      clearTimeout(debounceTimer.current);
    }
    debounceTimer.current = setTimeout(() => {
      const newFilters = { ...filters, [filterName]: value };
      const url = buildURL(newFilters);
      setRequestUrl(url);
    }, 300);
  };
  
  // Handle template selection
  const handleTemplateSelect = (templateParams) => {
    setFilters(prev => ({
      ...prev,
      ...templateParams
    }));
    setError(null);
    setValidationErrors({});
  };
  
  // Handle history query load
  const handleLoadQuery = (params) => {
    setFilters(params);
    setError(null);
    setValidationErrors({});
  };
  
  // Update URL preview on component mount and filter changes
  useEffect(() => {
    const url = buildURL(filters);
    setRequestUrl(url);
  }, [filters]);

  // Check if more data is available
  const hasMoreData = metadata?.resultset && 
    (parseInt(filters.offset || 0) + parseInt(filters.limit || 25)) < (metadata.resultset.count || 0);

  // If not logged in, show login form
  if (!token) {
    return <LoginForm onLogin={handleLogin} isLoading={isLoading} error={error} />;
  }

  // If logged in, show main app
  return (
    <div className="app-container">
      <div className="header">
        <div className="header-left">
          <h1>NOAA Climate Data Explorer</h1>
          <p>Zaawansowany klient dla NOAA API /data endpoint</p>
        </div>
        <div className="header-right">
          <RequestCounter count={requestCount} />
          <button className="btn btn-small" onClick={handleLogout}>
            Sign Out
          </button>
        </div>
      </div>

      <div className="main-content">
        <div className="layout-grid">
          <div className="left-column">
            <TemplateSelector onTemplateSelect={handleTemplateSelect} />
            
            <ParametersPanel
              filters={filters}
              onFilterChange={handleFilterChange}
              validationErrors={validationErrors}
            />
            
            <QueryHistory 
              history={queryHistory}
              onLoadQuery={handleLoadQuery}
            />
          </div>
          
          <div className="right-column">
            <URLPreview 
              url={requestUrl} 
              token={token}
            />
            
            <div className="fetch-button-container">
              <button 
                className="btn" 
                onClick={() => fetchData(false)} 
                disabled={isLoading}
              >
                {isLoading ? 'Pobieranie...' : 'Fetch Data'}
              </button>
            </div>

            {error && <ErrorMessage message={error} />}

            {isLoading ? (
              <LoadingSpinner />
            ) : (
              <>
                {rawResponse && allData.length > 0 && (
                  <div className="results-actions">
                    <RawJSON data={rawResponse} />
                  </div>
                )}
                
                <DataTable 
                  data={allData} 
                  metadata={metadata}
                  onLoadMore={loadMore}
                  hasMore={hasMoreData}
                  isLoadingMore={isLoadingMore}
                />
              </>
            )}
          </div>
        </div>
      </div>

      <div className="footer">
        <p>
          <strong>Limity API:</strong> 5 żądań/s, 10000 żądań/dzień | 
          <a href="https://www.ncei.noaa.gov/cdo-web/webservices/v2" target="_blank" rel="noopener noreferrer">
            Dokumentacja NOAA API
          </a>
        </p>
      </div>
    </div>
  );
};

// Render the app
const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(<App />);