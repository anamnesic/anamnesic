import { useState, useMemo } from 'react';
import { useCollection } from '../hooks/useCollection';
import FileUpload, { FilePreview } from '../components/FileUpload';
import { formatDate } from '../utils/helpers';
import {
  ScanLine, FileText, Calendar, Send,
  Trash2, Clock, CheckCircle2, AlertCircle, BarChart3, TrendingUp
} from 'lucide-react';
import DatePicker from '../components/DatePicker';

const MONTHS = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
  'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];

export default function Digitalizacao() {
  const { data: scannedDocs, add, remove } = useCollection('scanned_documents');
  const { add: addFinancial } = useCollection('financial');
  const [files, setFiles] = useState([]);
  const [processing, setProcessing] = useState(false);
  const [reportType, setReportType] = useState('daily');
  const [successMsg, setSuccessMsg] = useState('');
  const [dateFilter, setDateFilter] = useState(new Date().toISOString().split('T')[0]);
  const [dateRangeFilter, setDateRangeFilter] = useState('all');

  const consultsByDay = useMemo(() => {
    const filtered = scannedDocs.filter(doc => {
      const docDate = doc.date || doc.createdAt?.toDate?.()?.toISOString?.()?.split('T')[0] || '';
      if (!docDate) return true;
      if (dateRangeFilter === 'day') return docDate === dateFilter;
      if (dateRangeFilter === 'month') return docDate.substring(0, 7) === dateFilter.substring(0, 7);
      return true;
    });
    const grouped = {};
    filtered.forEach(doc => {
      const date = doc.date || doc.createdAt?.toDate?.()?.toISOString?.()?.split('T')[0] || 'Sem data';
      if (!grouped[date]) grouped[date] = [];
      grouped[date].push(doc);
    });
    return Object.entries(grouped)
      .sort(([a], [b]) => b.localeCompare(a))
      .map(([date, docs]) => ({ date, count: docs.length, docs }));
  }, [scannedDocs, dateFilter, dateRangeFilter]);

  const stats = useMemo(() => {
    const today = new Date().toISOString().split('T')[0];
    const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
    const monthAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
    return {
      today: scannedDocs.filter(d => (d.date || '') === today).length,
      week: scannedDocs.filter(d => (d.date || '') >= weekAgo).length,
      month: scannedDocs.filter(d => (d.date || '') >= monthAgo).length,
      total: scannedDocs.length,
    };
  }, [scannedDocs]);

  const handleUpload = (uploadedFiles) => setFiles(prev => [...prev, ...uploadedFiles]);
  const removeFile = (index) => setFiles(prev => prev.filter((_, i) => i !== index));

  const handleScan = async () => {
    if (files.length === 0) return;
    setProcessing(true);
    try {
      for (const file of files) {
        await add({
          fileName: file.name, fileType: file.type, fileSize: file.size,
          fileData: file.data, date: new Date().toISOString().split('T')[0],
          status: 'pending_analysis', analysisResult: null,
          consultationType: null, patientName: null, patientId: null, notes: null,
        });
      }
      setFiles([]);
      setSuccessMsg('Documentos enviados com sucesso! Aguardando análise.');
      setTimeout(() => setSuccessMsg(''), 4000);
    } catch (err) {
      console.error('Erro ao salvar documentos:', err);
    } finally {
      setProcessing(false);
    }
  };

  const handleSendToFinancial = async () => {
    setProcessing(true);
    try {
      const now = new Date();
      let startDate, periodLabel;
      if (reportType === 'daily') {
        startDate = now.toISOString().split('T')[0];
        periodLabel = `Relatório Diário - ${formatDate(startDate)}`;
      } else if (reportType === 'weekly') {
        startDate = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
        periodLabel = `Relatório Semanal - ${formatDate(startDate)} a ${formatDate(now.toISOString().split('T')[0])}`;
      } else {
        startDate = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
        periodLabel = `Relatório Mensal - ${formatDate(startDate)} a ${formatDate(now.toISOString().split('T')[0])}`;
      }
      const docsInPeriod = scannedDocs.filter(d => (d.date || '') >= startDate);
      await addFinancial({
        type: 'income',
        description: `${periodLabel} — ${docsInPeriod.length} consulta(s) digitalizada(s)`,
        amount: 0, date: now.toISOString().split('T')[0], status: 'pending',
        paymentMethod: '', patientId: '', source: 'document_scan',
        reportType, totalConsults: docsInPeriod.length,
      });
      setSuccessMsg(`Relatório ${reportType === 'daily' ? 'diário' : reportType === 'weekly' ? 'semanal' : 'mensal'} enviado ao faturamento!`);
      setTimeout(() => setSuccessMsg(''), 4000);
    } catch (err) {
      console.error('Erro ao enviar para faturamento:', err);
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Digitalização</h1>
          <p className="text-gray-500 mt-1">Escaneie documentos, analise consultas e gere relatórios</p>
        </div>
      </div>

      {successMsg && (
        <div className="flex items-center gap-2 p-3 bg-green-50 border border-green-200 rounded-lg text-green-700 text-sm">
          <CheckCircle2 className="w-4 h-4 flex-shrink-0" /> {successMsg}
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-3 gap-3 sm:gap-4">
        {[
          { label: 'Hoje', value: stats.today, Icon: Calendar, color: 'teal' },
          { label: 'Semana', value: stats.week, Icon: BarChart3, color: 'blue' },
          { label: 'Mês', value: stats.month, Icon: TrendingUp, color: 'green' },
        ].map(({ label, value, Icon, color }) => (
          <div key={label} className={`group bg-white rounded-xl border border-gray-100 p-3 sm:p-4 shadow-sm hover:shadow-md hover:border-${color}-100 transition-all duration-200`}>
            <div className="flex flex-col items-center sm:items-start gap-1 sm:gap-1.5">
              <div className={`w-8 h-8 sm:w-10 sm:h-10 bg-${color}-50 rounded-lg flex items-center justify-center group-hover:scale-105 transition-transform duration-200`}>
                <Icon className={`w-4 h-4 sm:w-5 sm:h-5 text-${color}-600`} />
              </div>
              <span className="text-[10px] sm:text-xs text-gray-500 font-medium">{label}</span>
              <p className="text-base sm:text-2xl font-bold text-gray-900">{value}</p>
              <span className="text-[9px] sm:text-xs text-gray-400">consultas</span>
            </div>
          </div>
        ))}
      </div>

      {/* Upload */}
      <div className="bg-white rounded-xl border border-gray-100 p-6 shadow-sm hover:shadow-md transition-shadow duration-200">
        <div className="flex items-center gap-2 mb-4">
          <ScanLine className="w-5 h-5 text-teal-600" />
          <h2 className="text-lg font-semibold text-gray-900">Escanear Documento</h2>
        </div>
        <p className="text-sm text-gray-500 mb-4">
          Envie documentos de consultas para digitalização. A análise automática do conteúdo será implementada em breve.
        </p>
        <FileUpload onUpload={handleUpload} maxFiles={10} existingFiles={files} />
        <FilePreview files={files} onRemove={removeFile} />
        {files.length > 0 && (
          <button onClick={handleScan} disabled={processing}
            className="mt-4 w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-teal-600 hover:bg-teal-700 disabled:bg-gray-300 text-white rounded-lg font-medium transition cursor-pointer">
            <ScanLine className="w-4 h-4" />
            {processing ? 'Processando...' : `Digitalizar ${files.length} documento(s)`}
          </button>
        )}
      </div>

      {/* Enviar ao Faturamento */}
      <div className="bg-white rounded-xl border border-gray-100 p-4 shadow-sm hover:shadow-md transition-shadow duration-200">
        <div className="flex items-center gap-3 flex-wrap">
          <div className="flex items-center gap-2">
            <Send className="w-4 h-4 text-teal-600" />
            <h2 className="text-sm font-semibold text-gray-900">Faturamento</h2>
          </div>
          <select value={reportType} onChange={e => setReportType(e.target.value)}
            className="px-3 py-1.5 border border-gray-300 rounded-lg text-sm outline-none">
            <option value="daily">Diário</option>
            <option value="weekly">Semanal</option>
            <option value="monthly">Mensal</option>
          </select>
          <span className="text-sm text-gray-500">
            {reportType === 'daily' && `${stats.today} consulta(s)`}
            {reportType === 'weekly' && `${stats.week} consulta(s)`}
            {reportType === 'monthly' && `${stats.month} consulta(s)`}
          </span>
          <button onClick={handleSendToFinancial} disabled={processing || scannedDocs.length === 0}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-300 text-white text-sm rounded-lg font-medium transition cursor-pointer">
            <Send className="w-3.5 h-3.5" />
            {processing ? 'Enviando...' : 'Enviar'}
          </button>
          {scannedDocs.length === 0 && (
            <span className="text-xs text-yellow-700 flex items-center gap-1">
              <AlertCircle className="w-3 h-3" /> Nenhum documento
            </span>
          )}
        </div>
      </div>

      {/* Consultas por Dia */}
      <div className="bg-white rounded-xl border border-gray-100 overflow-hidden shadow-sm hover:shadow-md transition-shadow duration-200">
        <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between flex-wrap gap-3">
          <div>
            <h2 className="text-lg font-semibold text-gray-900">Consultas por Dia</h2>
            <p className="text-sm text-gray-500">Documentos digitalizados agrupados por data</p>
          </div>
          <div className="flex items-center gap-2">
            <div className="flex gap-1">
              {['all', 'day', 'month'].map((r, i) => (
                <button key={r} onClick={() => setDateRangeFilter(r)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all cursor-pointer border-2 ${dateRangeFilter === r ? 'bg-teal-600 text-white border-teal-700' : 'bg-gray-50 text-gray-700 border-gray-300 hover:border-teal-300'}`}>
                  {['Todas', 'Dia', 'Mês'][i]}
                </button>
              ))}
            </div>
            {dateRangeFilter === 'month' ? (
              <div className="flex gap-1">
                <select value={dateFilter.substring(5, 7)}
                  onChange={e => setDateFilter(`${dateFilter.substring(0, 5)}${e.target.value}-01`)}
                  className="px-2 py-1.5 border-2 border-gray-300 rounded-lg text-xs font-medium outline-none bg-white">
                  {MONTHS.map((m, i) => <option key={i} value={String(i + 1).padStart(2, '0')}>{m}</option>)}
                </select>
                <input type="number" value={dateFilter.substring(0, 4)}
                  onChange={e => setDateFilter(`${e.target.value}-${dateFilter.substring(5, 7)}-01`)}
                  min="2000" max="2100"
                  className="px-2 py-1.5 border-2 border-gray-300 rounded-lg text-xs font-medium outline-none w-16" />
              </div>
            ) : dateRangeFilter === 'day' ? (
              <DatePicker
                value={dateFilter}
                onChange={v => setDateFilter(v)}
                className="w-36"
              />
            ) : null}
          </div>
        </div>
        {consultsByDay.length === 0 ? (
          <div className="text-center py-12 text-gray-500">
            <ScanLine className="w-10 h-10 mx-auto mb-3 text-gray-300" />
            <p>Nenhum documento digitalizado</p>
            <p className="text-xs mt-1">Envie documentos para ver o quantitativo por dia</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-100">
            {consultsByDay.map(({ date, count, docs }) => (
              <div key={date} className="px-6 py-4">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-teal-600" />
                    <span className="font-medium text-gray-900">{formatDate(date)}</span>
                  </div>
                  <span className="bg-teal-100 text-teal-800 px-2.5 py-0.5 rounded-full text-sm font-medium">
                    {count} consulta{count !== 1 ? 's' : ''}
                  </span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {docs.map(doc => (
                    <div key={doc.id} className="flex items-center gap-1.5 bg-gray-50 border border-gray-200 rounded-lg px-2.5 py-1.5 text-xs">
                      <FileText className="w-3 h-3 text-gray-400" />
                      <span className="text-gray-700 max-w-[150px] truncate">{doc.fileName}</span>
                      {doc.status === 'pending_analysis' && <Clock className="w-3 h-3 text-yellow-500" title="Aguardando análise" />}
                      <button onClick={() => remove(doc.id)}
                        className="ml-1 text-red-400 hover:text-red-600 cursor-pointer" aria-label="Remover">
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
