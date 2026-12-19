import { useState } from 'react';
import { Check, ChevronLeft, ChevronRight, Eye, History, RotateCw, Search, Trash2 } from 'lucide-react';
import { formatDateTime } from '../utils/formatters';

export function HistoryPanel({
  items,
  selectedReportId,
  page,
  totalPages,
  totalElements,
  statusFilter,
  searchQuery,
  isLoading,
  onSearchChange,
  onStatusFilterChange,
  onPageChange,
  onRefresh,
  onSelectReport,
  onDeleteReport,
}) {
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);

  const handleDeleteClick = (id) => {
    if (confirmDeleteId === id) {
      setConfirmDeleteId(null);
      onDeleteReport(id);
    } else {
      setConfirmDeleteId(id);
      window.setTimeout(() => {
        setConfirmDeleteId((current) => (current === id ? null : current));
      }, 3000);
    }
  };

  return (
    <section className="history-card">
      <div className="history-header">
        <div>
          <h3>
            <History size={18} />
            Persisted Analysis History
          </h3>
          <p className="table-subtitle">
            Click any historical report to inspect its full threat breakdown ({totalElements} stored).
          </p>
        </div>

        <div className="table-actions">
          <div className="search-box">
            <Search size={14} />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Filter by filename..."
              aria-label="Filter history by filename"
            />
          </div>

          <select
            className="select-filter"
            value={statusFilter}
            onChange={(e) => onStatusFilterChange(e.target.value)}
            aria-label="Filter history by status"
          >
            <option value="">All Statuses</option>
            <option value="CRITICAL_ALERT">Critical Alert</option>
            <option value="ELEVATED_RISK">Elevated Risk</option>
            <option value="NORMAL">Normal</option>
          </select>

          <button type="button" className="btn btn-sm btn-outline" onClick={onRefresh} disabled={isLoading}>
            <RotateCw size={14} className={isLoading ? 'spin' : ''} />
            Refresh
          </button>
        </div>
      </div>

      <div className="table-responsive">
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>File Name</th>
              <th>Format</th>
              <th>Total Logs</th>
              <th>Errors</th>
              <th>Failed Logins</th>
              <th>Suspicious IPs</th>
              <th>Status</th>
              <th>Analyzed At</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {items.length === 0 ? (
              <tr>
                <td colSpan={10} className="empty-table-msg">
                  {isLoading ? 'Loading persisted history...' : 'No analysis reports match your filters.'}
                </td>
              </tr>
            ) : (
              items.map((item) => {
                const statusClass =
                  item.overallStatus === 'CRITICAL_ALERT'
                    ? 'badge-critical'
                    : item.overallStatus === 'ELEVATED_RISK'
                    ? 'badge-high'
                    : 'badge-low';

                const isSelected = selectedReportId === item.id;

                return (
                  <tr
                    key={item.id}
                    className={`history-row ${isSelected ? 'selected-row' : ''}`}
                    onClick={() => onSelectReport(item.id)}
                  >
                    <td>#{item.id}</td>
                    <td>
                      <code>{item.fileName}</code>
                    </td>
                    <td>
                      <span className="muted-text">{item.logFormat || 'STANDARD'}</span>
                    </td>
                    <td>{item.totalLogs.toLocaleString()}</td>
                    <td className="text-red">{item.errorCount}</td>
                    <td className="text-amber">{item.failedLogins}</td>
                    <td>{item.suspiciousIpCount}</td>
                    <td>
                      <span className={`badge-risk ${statusClass}`}>{item.overallStatus}</span>
                    </td>
                    <td>{formatDateTime(item.createdAt)}</td>
                    <td>
                      <div className="row-actions" onClick={(e) => e.stopPropagation()}>
                        <button
                          type="button"
                          className="btn-icon-sm"
                          title="Inspect Report"
                          aria-label={`Inspect report ${item.id}`}
                          onClick={() => onSelectReport(item.id)}
                        >
                          <Eye size={14} />
                        </button>
                        <button
                          type="button"
                          className={`btn-icon-sm btn-danger-sm ${confirmDeleteId === item.id ? 'confirm-delete' : ''}`}
                          title={confirmDeleteId === item.id ? 'Click again to confirm delete' : 'Delete Report'}
                          aria-label={confirmDeleteId === item.id ? `Confirm delete report ${item.id}` : `Delete report ${item.id}`}
                          onClick={() => handleDeleteClick(item.id)}
                        >
                          {confirmDeleteId === item.id ? <Check size={14} /> : <Trash2 size={14} />}
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {totalPages > 1 && (
        <div className="pagination-bar">
          <span className="muted-text">
            Page {page + 1} of {totalPages}
          </span>
          <div className="pagination-controls">
            <button
              type="button"
              className="btn btn-outline btn-sm"
              disabled={page <= 0}
              onClick={() => onPageChange(page - 1)}
            >
              <ChevronLeft size={14} /> Prev
            </button>
            <button
              type="button"
              className="btn btn-outline btn-sm"
              disabled={page + 1 >= totalPages}
              onClick={() => onPageChange(page + 1)}
            >
              Next <ChevronRight size={14} />
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
