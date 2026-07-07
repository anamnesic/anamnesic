import { useMemo } from 'react';
import { formatDate } from '../utils/helpers';
import {
  BarChart3, Calendar, FileText, TrendingUp, Clock,
  CheckCircle2, Activity, PieChart,
} from 'lucide-react';

export default function ScanDashboard({ docs }) {
  const stats = useMemo(() => {
    const today = new Date().toISOString().split('T')[0];
    const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
    const monthAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];

    return {
      today: docs.filter(d => d.date === today).length,
      week: docs.filter(d => d.date >= weekAgo).length,
      month: docs.filter(d => d.date >= monthAgo).length,
      total: docs.length,
      analyzed: docs.filter(d => d.status === 'analyzed').length,
      pending: docs.filter(d => d.status === 'pending_analysis').length,
    };
  }, [docs]);

  const byDay = useMemo(() => {
    const map = {};
    docs.forEach(d => {
      const date = d.date || 'Sem data';
      if (!map[date]) map[date] = 0;
      map[date]++;
    });
    return Object.entries(map)
      .sort(([a], [b]) => a.localeCompare(b))
      .slice(-14);
  }, [docs]);

  const byType = useMemo(() => {
    const map = {};
    docs.forEach(d => {
      const t = d.consultationType || 'Outros';
      if (!map[t]) map[t] = 0;
      map[t]++;
    });
    return Object.entries(map).sort(([, a], [, b]) => b - a);
  }, [docs]);

  const maxCount = Math.max(...byDay.map(([, c]) => c), 1);
  const maxTypeCount = Math.max(...byType.map(([, c]) => c), 1);

  const colors = ['bg-teal-500', 'bg-blue-500', 'bg-purple-500', 'bg-orange-500', 'bg-pink-500', 'bg-indigo-500', 'bg-red-500', 'bg-green-500'];

  return (
    <div className="space-y-6">
      {/* Stats cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
        <div className="group bg-white rounded-xl border border-gray-100 p-3 sm:p-4 shadow-sm hover:shadow-md hover:border-teal-100 transition-all duration-200">
          <div className="flex items-center gap-2 mb-1">
            <div className="w-8 h-8 bg-teal-50 rounded-lg flex items-center justify-center">
              <Calendar className="w-4 h-4 text-teal-600" />
            </div>
            <span className="text-xs text-gray-500 font-medium">Hoje</span>
          </div>
          <p className="text-xl sm:text-2xl font-bold text-gray-900 mt-1">{stats.today}</p>
          <p className="text-xs text-gray-400">documentos</p>
        </div>
        <div className="group bg-white rounded-xl border border-gray-100 p-3 sm:p-4 shadow-sm hover:shadow-md hover:border-blue-100 transition-all duration-200">
          <div className="flex items-center gap-2 mb-1">
            <div className="w-8 h-8 bg-blue-50 rounded-lg flex items-center justify-center">
              <BarChart3 className="w-4 h-4 text-blue-600" />
            </div>
            <span className="text-xs text-gray-500 font-medium">Semana</span>
          </div>
          <p className="text-xl sm:text-2xl font-bold text-gray-900 mt-1">{stats.week}</p>
          <p className="text-xs text-gray-400">documentos</p>
        </div>
        <div className="group bg-white rounded-xl border border-gray-100 p-3 sm:p-4 shadow-sm hover:shadow-md hover:border-green-100 transition-all duration-200">
          <div className="flex items-center gap-2 mb-1">
            <div className="w-8 h-8 bg-green-50 rounded-lg flex items-center justify-center">
              <TrendingUp className="w-4 h-4 text-green-600" />
            </div>
            <span className="text-xs text-gray-500 font-medium">Mês</span>
          </div>
          <p className="text-xl sm:text-2xl font-bold text-gray-900 mt-1">{stats.month}</p>
          <p className="text-xs text-gray-400">documentos</p>
        </div>
        <div className="group bg-white rounded-xl border border-gray-100 p-3 sm:p-4 shadow-sm hover:shadow-md hover:border-purple-100 transition-all duration-200">
          <div className="flex items-center gap-2 mb-1">
            <div className="w-8 h-8 bg-purple-50 rounded-lg flex items-center justify-center">
              <FileText className="w-4 h-4 text-purple-600" />
            </div>
            <span className="text-xs text-gray-500 font-medium">Total</span>
          </div>
          <p className="text-xl sm:text-2xl font-bold text-gray-900 mt-1">{stats.total}</p>
          <p className="text-xs text-gray-400">documentos</p>
        </div>
      </div>

      {/* Status dos Documentos */}
      <div className="bg-white rounded-xl border border-gray-100 p-5 shadow-sm hover:shadow-md transition-shadow duration-200">
        <div className="flex items-center gap-2 mb-4">
          <div className="w-10 h-10 bg-teal-50 rounded-lg flex items-center justify-center">
            <Activity className="w-5 h-5 text-teal-600" />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-gray-900">Status dos Documentos</h2>
            <p className="text-sm text-gray-500">{stats.total} documentos no total</p>
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <div>
            <div className="space-y-4">
              <div>
                <div className="flex items-center justify-between mb-1">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-green-600" />
                    <span className="text-sm text-gray-600">Analisados</span>
                  </div>
                  <span className="text-sm font-semibold text-gray-900">{stats.analyzed}</span>
                </div>
                <div className="w-full bg-gray-100 rounded-full h-2">
                  <div className="bg-green-500 h-2 rounded-full transition-all duration-500" style={{ width: `${stats.total ? (stats.analyzed / stats.total) * 100 : 0}%` }} />
                </div>
              </div>
              <div>
                <div className="flex items-center justify-between mb-1">
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-yellow-500" />
                    <span className="text-sm text-gray-600">Pendentes</span>
                  </div>
                  <span className="text-sm font-semibold text-gray-900">{stats.pending}</span>
                </div>
                <div className="w-full bg-gray-100 rounded-full h-2">
                  <div className="bg-yellow-400 h-2 rounded-full transition-all duration-500" style={{ width: `${stats.total ? (stats.pending / stats.total) * 100 : 0}%` }} />
                </div>
              </div>
            </div>
          </div>
          <div className="space-y-3 text-sm bg-gray-50 p-4 rounded-lg">
            <div className="flex justify-between">
              <span className="text-gray-500">Média por dia (30d)</span>
              <span className="font-medium text-gray-900">{(stats.total / 30).toFixed(1)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Tipos de consulta</span>
              <span className="font-medium text-gray-900">{byType.length}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Taxa de análise</span>
              <span className="font-medium text-gray-900">{stats.total ? Math.round((stats.analyzed / stats.total) * 100) : 0}%</span>
            </div>
          </div>
        </div>
      </div>

      {/* Documentos por Dia */}
      <div className="bg-white rounded-xl border border-gray-100 p-5 shadow-sm hover:shadow-md transition-shadow duration-200">
        <div className="flex items-center gap-2 mb-4">
          <div className="w-10 h-10 bg-teal-50 rounded-lg flex items-center justify-center">
            <BarChart3 className="w-5 h-5 text-teal-600" />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-gray-900">Documentos por Dia</h2>
            <p className="text-sm text-gray-500">Últimos 14 dias</p>
          </div>
        </div>
        {byDay.length === 0 ? (
          <div className="text-center py-8 text-gray-400">
            <FileText className="w-10 h-10 mx-auto mb-2 opacity-40" />
            <p className="text-sm">Nenhum documento no período</p>
          </div>
        ) : (
          <div className="flex items-end gap-1 sm:gap-2 h-40">
            {byDay.map(([date, count]) => (
              <div key={date} className="flex-1 flex flex-col items-center gap-1 h-full justify-end group">
                <span className="text-xs font-medium text-gray-700 opacity-0 group-hover:opacity-100 transition-opacity duration-200">{count}</span>
                <div
                  className="w-full max-w-[28px] sm:max-w-[32px] bg-gradient-to-t from-teal-500 to-teal-400 rounded-t-md hover:from-teal-600 hover:to-teal-500 transition-all duration-200 cursor-pointer"
                  style={{ height: `${(count / maxCount) * 100}%`, minHeight: count > 0 ? '4px' : '0' }}
                  title={`${formatDate(date)}: ${count} documento(s)`}
                />
                <span className="text-[9px] sm:text-[10px] text-gray-400 truncate w-full text-center">
                  {new Date(date).getDate()}/{new Date(date).getMonth() + 1}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Por Tipo de Consulta */}
      <div className="bg-white rounded-xl border border-gray-100 p-5 shadow-sm hover:shadow-md transition-shadow duration-200">
        <div className="flex items-center gap-2 mb-4">
          <div className="w-10 h-10 bg-blue-50 rounded-lg flex items-center justify-center">
            <PieChart className="w-5 h-5 text-blue-600" />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-gray-900">Distribuição por Tipo</h2>
            <p className="text-sm text-gray-500">{byType.length} tipos de consulta</p>
          </div>
        </div>
        {byType.length === 0 ? (
          <div className="text-center py-6 text-gray-400 text-sm">Nenhum dado disponível</div>
        ) : (
          <div className="space-y-3">
            {byType.map(([type, count], idx) => (
              <div key={type} className="group">
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-gray-700 group-hover:text-gray-900 transition-colors">{type}</span>
                  <span className="font-medium text-gray-900">{count}</span>
                </div>
                <div className="w-full bg-gray-100 rounded-full h-2.5 group-hover:h-3 transition-all duration-200">
                  <div
                    className={`${colors[idx % colors.length]} h-2.5 group-hover:h-3 rounded-full transition-all duration-500`}
                    style={{ width: `${(count / maxTypeCount) * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
