import { useState, useEffect } from 'react';
import { useCollection } from '../hooks/useCollection';
import { formatCurrency, APPOINTMENT_STATUS } from '../utils/helpers';
import { where } from '../services/firestore';
import { Users, Calendar, DollarSign, Clock, TrendingUp, Activity } from 'lucide-react';
import ScanDashboard from '../components/ScanDashboard';

export default function Dashboard() {
  const { data: patients } = useCollection('patients');
  const { data: appointments } = useCollection('appointments');
  const { data: financial } = useCollection('financial');
  const { data: scannedDocs } = useCollection('scanned_documents');

  const today = new Date().toISOString().split('T')[0];
  const activePatients = patients.filter(p => p.status === 'active');
  const todayAppointments = appointments.filter(a => a.date === today).sort((a, b) => (a.time || '').localeCompare(b.time || ''));
  const monthRevenue = financial.filter(f => f.type === 'income' && f.status === 'paid').reduce((sum, f) => sum + (f.amount || 0), 0);

  const cards = [
    { label: 'Pacientes Ativos', value: activePatients.length, icon: Users, color: 'bg-blue-500', bg: 'bg-blue-50' },
    { label: 'Consultas Hoje', value: todayAppointments.length, icon: Calendar, color: 'bg-teal-500', bg: 'bg-teal-50' },
    { label: 'Receita (Mês)', value: formatCurrency(monthRevenue), icon: DollarSign, color: 'bg-green-500', bg: 'bg-green-50' },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-500 mt-1">Visão geral da clínica</p>
      </div>

      {/* Stats cards */}
      <div className="grid grid-cols-3 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {cards.map(({ label, value, icon: Icon, color, bg }) => (
          <div key={label} className="group bg-white rounded-xl border border-gray-100 p-3 sm:p-5 shadow-sm hover:shadow-md hover:border-teal-100 transition-all duration-200 ease-out flex flex-col items-center sm:items-start text-center sm:text-left">
            <div className={`w-10 h-10 sm:w-12 sm:h-12 ${bg} rounded-lg sm:rounded-xl flex items-center justify-center mb-2 sm:mb-3 group-hover:scale-105 transition-transform duration-200`}>
              <Icon className="w-5 h-5 sm:w-6 sm:h-6 text-teal-600" />
            </div>
            <p className="text-[10px] sm:text-sm text-gray-500 font-medium truncate leading-tight">{label}</p>
            <p className="text-base sm:text-2xl font-bold mt-0.5 sm:mt-1 text-gray-900 leading-tight">{value}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Today's appointments */}
        <div className="bg-white rounded-xl border border-gray-100 p-6 shadow-sm hover:shadow-md transition-shadow duration-200">
          <div className="flex items-center gap-2 mb-4">
            <div className="w-10 h-10 bg-teal-50 rounded-lg flex items-center justify-center">
              <Clock className="w-5 h-5 text-teal-600" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-gray-900">Pendências de Hoje</h2>
              <p className="text-sm text-gray-500">{todayAppointments.length} consultas</p>
            </div>
          </div>
          {todayAppointments.length === 0 ? (
            <div className="text-center py-8 text-gray-400">
              <Calendar className="w-12 h-12 mx-auto mb-3 opacity-40" />
              <p>Nenhuma consulta agendada para hoje</p>
            </div>
          ) : (
            <div className="space-y-3">
              {todayAppointments.map(apt => (
                <div key={apt.id} className="flex items-center gap-4 p-3 rounded-lg hover:bg-gray-50/80 hover:shadow-xs transition-all duration-150">
                  <div className="text-center min-w-[60px] bg-teal-50 py-2 rounded-lg">
                    <p className="text-sm font-semibold text-teal-700">{apt.time}</p>
                    <p className="text-xs text-teal-500">{apt.duration}min</p>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-gray-900 truncate">{apt.patientName}</p>
                    <p className="text-sm text-gray-500">{apt.procedure} • {apt.doctor}</p>
                  </div>
                  <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${APPOINTMENT_STATUS[apt.status]?.color || 'bg-gray-100 text-gray-600'} transition-colors duration-150`}>
                    {APPOINTMENT_STATUS[apt.status]?.label || apt.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Quick stats */}
        <div className="bg-white rounded-xl border border-gray-100 p-6 shadow-sm hover:shadow-md transition-shadow duration-200">
          <div className="flex items-center gap-2 mb-4">
            <div className="w-10 h-10 bg-blue-50 rounded-lg flex items-center justify-center">
              <Activity className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-gray-900">Resumo Rápido</h2>
              <p className="text-sm text-gray-500">Métricas atualizadas</p>
            </div>
          </div>
          <div className="space-y-4">
            <QuickStat
              label="Consultas Confirmadas"
              value={todayAppointments.filter(a => a.status === 'confirmed').length}
              total={todayAppointments.length}
              color="bg-teal-500"
            />
            <QuickStat
              label="Consultas Pendentes"
              value={todayAppointments.filter(a => a.status === 'scheduled').length}
              total={todayAppointments.length}
              color="bg-blue-500"
            />
            <QuickStat
              label="Receitas Pendentes"
              value={financial.filter(f => f.type === 'income' && f.status === 'pending').length}
              total={financial.filter(f => f.type === 'income').length}
              color="bg-yellow-500"
            />
            <div className="pt-4 border-t border-gray-100">
              <div className="flex items-center gap-2 text-sm text-gray-500 bg-green-50 p-3 rounded-lg">
                <TrendingUp className="w-4 h-4 text-green-600" />
                <span>Clínica operando normalmente</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Digitalization Dashboard Section */}
      <div className="mt-8 pt-8 border-t border-gray-200">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Dashboard de Digitalização</h2>
          <p className="text-gray-500 mt-1">Visualização e análise dos documentos digitalizados</p>
        </div>
        <div className="mt-6">
          <ScanDashboard docs={scannedDocs} />
        </div>
      </div>
    </div>
  );

}

function QuickStat({ label, value, total, color }) {
  const pct = total > 0 ? (value / total) * 100 : 0;
  return (
    <div>
      <div className="flex justify-between text-sm mb-1">
        <span className="text-gray-600">{label}</span>
        <span className="font-medium text-gray-900">{value}/{total}</span>
      </div>
      <div className="w-full bg-gray-100 rounded-full h-2">
        <div className={`${color} h-2 rounded-full transition-all`} style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}
