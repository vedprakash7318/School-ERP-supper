import React, { useEffect, useState } from 'react';
import api from '../services/api';
import StatsCard from '../components/StatsCard';
import {
  Sparkles,
  MessageSquare,
  CheckCircle2,
  Download,
  Save,
  Phone,
  Mail,
  MapPin,
  Building2,
} from 'lucide-react';

const STATUS_BADGE = {
  NEW: 'bg-sky-50 text-sky-700 border-sky-200',
  CONTACTED: 'bg-amber-50 text-amber-700 border-amber-200',
  TRIAL_STARTED: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  CONVERTED: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  CLOSED: 'bg-slate-100 text-slate-600 border-slate-200',
};

const LeadsAndSettings = () => {
  const [leads, setLeads] = useState([]);
  const [summary, setSummary] = useState({
    trialsCount: 0,
    enquiriesCount: 0,
    convertedCount: 0,
    totalLeads: 0,
  });
  const [sourceFilter, setSourceFilter] = useState(''); // '' | 'TRIAL_SIGNUP' | 'WEBSITE'
  const [loading, setLoading] = useState(true);

  const [config, setConfig] = useState({
    appDownloadUrl: '',
  });
  const [savingConfig, setSavingConfig] = useState(false);
  const [configSavedMsg, setConfigSavedMsg] = useState('');

  useEffect(() => {
    fetchConfig();
  }, []);

  useEffect(() => {
    fetchLeads();
  }, [sourceFilter]);

  const fetchConfig = async () => {
    try {
      const res = await api.get('/super-admin/sales-config');
      if (res.data.success) {
        setConfig(res.data.data);
      }
    } catch (err) {
      console.error('Failed to load sales config:', err);
    }
  };

  const fetchLeads = async () => {
    setLoading(true);
    try {
      const res = await api.get('/super-admin/enquiries', {
        params: { limit: 100, source: sourceFilter },
      });
      if (res.data.success) {
        setLeads(res.data.data || []);
        if (res.data.summary) setSummary(res.data.summary);
      }
    } catch (err) {
      console.error('Failed to load leads:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveConfig = async (e) => {
    e.preventDefault();
    setSavingConfig(true);
    setConfigSavedMsg('');
    try {
      const res = await api.put('/super-admin/sales-config', config);
      if (res.data.success) {
        setConfig(res.data.data);
        setConfigSavedMsg('App download & redirect settings saved successfully!');
        setTimeout(() => setConfigSavedMsg(''), 3000);
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to save settings');
    } finally {
      setSavingConfig(false);
    }
  };

  const handleStatusChange = async (leadId, newStatus) => {
    try {
      const res = await api.patch(`/super-admin/enquiries/${leadId}`, { status: newStatus });
      if (res.data.success) {
        setLeads((prev) =>
          prev.map((l) => ((l.id || l._id) === leadId ? { ...l, status: newStatus } : l))
        );
        fetchLeads();
      }
    } catch (err) {
      console.error('Status update failed:', err);
    }
  };

  return (
    <div className="p-6 sm:p-8 space-y-6">
      <div>
        <h2 className="text-2xl font-extrabold text-slate-900">
          Website Free Trials, Enquiries &amp; App Controls
        </h2>
        <p className="text-xs text-slate-500 mt-1">
          Track how many schools took a Free Trial or sent an Enquiry from the Sales Website, and control App Download / Web Redirect links.
        </p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        <StatsCard
          title="Website Free Trials"
          value={summary.trialsCount}
          icon={Sparkles}
          color="emerald"
          subtitle="Schools started trial from website"
        />
        <StatsCard
          title="Website Enquiries"
          value={summary.enquiriesCount}
          icon={MessageSquare}
          color="blue"
          subtitle="Callback & demo requests"
        />
        <StatsCard
          title="Converted Leads"
          value={summary.convertedCount}
          icon={CheckCircle2}
          color="brand"
          subtitle="Upgraded to paid plans"
        />
      </div>

      {/* App Download Link Configuration Card */}
      <form
        onSubmit={handleSaveConfig}
        className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
          <div>
            <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <Download className="w-4 h-4 text-emerald-600" />
              <span>Mobile App Download Link (Sales Website)</span>
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Users create their Free Trial account on the website, download this app, and log in using the same Email &amp; Password.
            </p>
          </div>
          {configSavedMsg && (
            <span className="text-xs font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-full">
              {configSavedMsg}
            </span>
          )}
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-end gap-3 text-sm">
          <div className="flex-1">
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Android App / APK / Play Store Download URL
            </label>
            <input
              type="url"
              value={config.appDownloadUrl || ''}
              onChange={(e) => setConfig({ ...config, appDownloadUrl: e.target.value })}
              placeholder="https://.../educloud-school-erp.apk or Play Store link"
              className="w-full px-3 py-2.5 border border-slate-200 rounded-xl text-xs font-mono focus:outline-none focus:ring-2 focus:ring-brand-500"
            />
          </div>

          <button
            type="submit"
            disabled={savingConfig}
            className="inline-flex items-center justify-center gap-1.5 px-5 py-2.5 bg-slate-900 hover:bg-slate-800 disabled:opacity-50 text-white font-bold text-xs rounded-xl shadow-sm flex-shrink-0"
          >
            <Save className="w-3.5 h-3.5" />
            <span>{savingConfig ? 'Saving...' : 'Save App Link'}</span>
          </button>
        </div>
      </form>

      {/* Trials & Enquiries List */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-bold text-slate-900">
              Trial Registrations &amp; Sales Enquiries ({leads.length})
            </h3>
            <p className="text-xs text-slate-500">
              All schools &amp; contacts submitted from your public Sales Landing Page
            </p>
          </div>

          <div className="flex items-center gap-1.5 bg-slate-100 p-1 rounded-xl text-xs font-bold">
            {[
              { value: '', label: `All (${summary.totalLeads})` },
              { value: 'TRIAL_SIGNUP', label: `Free Trials (${summary.trialsCount})` },
              { value: 'WEBSITE', label: `Enquiries (${summary.enquiriesCount})` },
            ].map((tab) => (
              <button
                key={tab.value}
                type="button"
                onClick={() => setSourceFilter(tab.value)}
                className={`px-3 py-1.5 rounded-lg transition-all ${
                  sourceFilter === tab.value
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="p-10 text-center">
            <div className="inline-block w-7 h-7 border-3 border-brand-500 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : leads.length === 0 ? (
          <div className="p-10 text-center text-sm text-slate-400">
            No website trials or enquiries recorded yet.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-600">
              <thead className="bg-slate-50 text-slate-500 uppercase tracking-wider font-bold border-b border-slate-200">
                <tr>
                  <th className="py-3 px-4">Type</th>
                  <th className="py-3 px-4">School &amp; City</th>
                  <th className="py-3 px-4">Contact Person</th>
                  <th className="py-3 px-4">Notes / Requirement</th>
                  <th className="py-3 px-4">Date</th>
                  <th className="py-3 px-4 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {leads.map((lead) => (
                  <tr key={lead.id || lead._id} className="hover:bg-slate-50/70">
                    <td className="py-3 px-4">
                      <span
                        className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-extrabold border ${
                          lead.source === 'TRIAL_SIGNUP'
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                            : 'bg-indigo-50 text-indigo-700 border-indigo-200'
                        }`}
                      >
                        {lead.source === 'TRIAL_SIGNUP' ? 'FREE TRIAL' : 'ENQUIRY'}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <div className="font-bold text-slate-900 flex items-center gap-1">
                        <Building2 className="w-3.5 h-3.5 text-slate-400" />
                        <span>{lead.schoolName}</span>
                      </div>
                      {lead.city && (
                        <div className="text-[11px] text-slate-400 flex items-center gap-1 mt-0.5">
                          <MapPin className="w-3 h-3" />
                          <span>{lead.city}</span>
                        </div>
                      )}
                    </td>
                    <td className="py-3 px-4">
                      <div className="font-semibold text-slate-800">{lead.contactName}</div>
                      <div className="text-[11px] font-mono text-emerald-700 flex items-center gap-1 mt-0.5">
                        <Phone className="w-3 h-3" />
                        <a href={`tel:${lead.phone}`} className="hover:underline">
                          {lead.phone}
                        </a>
                      </div>
                      {lead.email && (
                        <div className="text-[11px] text-slate-400 flex items-center gap-1">
                          <Mail className="w-3 h-3" />
                          <span>{lead.email}</span>
                        </div>
                      )}
                    </td>
                    <td className="py-3 px-4 max-w-xs">
                      <p className="text-slate-600 line-clamp-2">{lead.message || '—'}</p>
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap text-slate-500">
                      {new Date(lead.createdAt).toLocaleDateString('en-IN', {
                        day: '2-digit',
                        month: 'short',
                        year: 'numeric',
                      })}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <select
                        value={lead.status}
                        onChange={(e) => handleStatusChange(lead.id || lead._id, e.target.value)}
                        className={`px-2 py-1 rounded-lg border text-[11px] font-bold focus:outline-none ${
                          STATUS_BADGE[lead.status] || 'bg-slate-50 text-slate-700 border-slate-200'
                        }`}
                      >
                        <option value="NEW">NEW</option>
                        <option value="CONTACTED">CONTACTED</option>
                        <option value="TRIAL_STARTED">TRIAL STARTED</option>
                        <option value="CONVERTED">CONVERTED</option>
                        <option value="CLOSED">CLOSED</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default LeadsAndSettings;
