import { useState, useEffect } from 'react';
import { useCollection } from '../hooks/useCollection';
import { formatDate } from '../utils/helpers';
import { addDocument, getDocuments, setDocument } from '../services/firestore';
import FileUpload, { FilePreview } from '../components/FileUpload';
import { FileText, Plus, X, ChevronDown, ChevronUp, Paperclip } from 'lucide-react';
import DatePicker from '../components/DatePicker';

const TEETH = [
  [18,17,16,15,14,13,12,11,21,22,23,24,25,26,27,28],
  [48,47,46,45,44,43,42,41,31,32,33,34,35,36,37,38],
];

const TOOTH_CONDITIONS = [
  { key: 'healthy', label: 'Saudável', color: '#10b981' },
  { key: 'cavity', label: 'Cárie', color: '#ef4444' },
  { key: 'restored', label: 'Restaurado', color: '#3b82f6' },
  { key: 'missing', label: 'Ausente', color: '#6b7280' },
  { key: 'crown', label: 'Coroa', color: '#f59e0b' },
  { key: 'implant', label: 'Implante', color: '#8b5cf6' },
  { key: 'root_canal', label: 'Canal', color: '#ec4899' },
];

export default function Records() {
  const { data: allPatients } = useCollection('patients');
  const patients = allPatients.filter(p => p.status === 'active');
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [odontogram, setOdontogram] = useState({});
  const [evolutions, setEvolutions] = useState([]);
  const [selectedCondition, setSelectedCondition] = useState('cavity');
  const [showEvolutionForm, setShowEvolutionForm] = useState(false);
  const [evolutionForm, setEvolutionForm] = useState({ date: new Date().toISOString().split('T')[0], doctor: '', procedure: '', notes: '', files: [] });
  const [tab, setTab] = useState('odontogram');

  useEffect(() => {
    if (!selectedPatient) return;
    // Load odontogram
    getDocuments('odontograms').then(docs => {
      const found = docs.find(o => o.patientId === selectedPatient.id);
      setOdontogram(found?.teeth || {});
    });
    // Load evolutions
    getDocuments('evolutions').then(docs => {
      setEvolutions(docs.filter(e => e.patientId === selectedPatient.id).sort((a, b) => (b.date || '').localeCompare(a.date || '')));
    });
  }, [selectedPatient]);

  const setToothCondition = async (tooth) => {
    const updated = { ...odontogram, [tooth]: selectedCondition };
    setOdontogram(updated);
    const allOdontograms = await getDocuments('odontograms');
    const existing = allOdontograms.find(o => o.patientId === selectedPatient.id);
    if (existing) {
      await setDocument('odontograms', existing.id, { teeth: updated });
    } else {
      await addDocument('odontograms', { patientId: selectedPatient.id, teeth: updated });
    }
  };

  const saveEvolution = async () => {
    await addDocument('evolutions', { ...evolutionForm, patientId: selectedPatient.id });
    const docs = await getDocuments('evolutions');
    setEvolutions(docs.filter(e => e.patientId === selectedPatient.id).sort((a, b) => (b.date || '').localeCompare(a.date || '')));
    setShowEvolutionForm(false);
    setEvolutionForm({ date: new Date().toISOString().split('T')[0], doctor: '', procedure: '', notes: '', files: [] });
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Prontuário</h1>
        <p className="text-gray-500 mt-1">Odontograma e evolução clínica</p>
      </div>

      {/* Patient selector */}
      <div className="bg-[#f9feff] rounded-xl border border-gray-200 p-4">
        <label className="block text-sm font-medium text-gray-700 mb-2">Selecione o Paciente</label>
        <select
          value={selectedPatient?.id || ''}
          onChange={e => setSelectedPatient(patients.find(p => p.id === e.target.value) || null)}
          className="w-full max-w-md px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 outline-none"
        >
          <option value="">Selecione um paciente</option>
          {patients.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
        </select>
      </div>

      {selectedPatient && (
        <>
          {/* Tabs */}
          <div className="flex gap-1 bg-gray-100 p-1 rounded-lg w-fit">
            <button onClick={() => setTab('odontogram')} className={`px-4 py-2 rounded-md text-sm font-medium transition cursor-pointer ${tab === 'odontogram' ? 'bg-[#f9fdfe] shadow text-gray-900' : 'text-gray-600'}`}>
              Odontograma
            </button>
            <button onClick={() => setTab('evolution')} className={`px-4 py-2 rounded-md text-sm font-medium transition cursor-pointer ${tab === 'evolution' ? 'bg-[#f9fdfe] shadow text-gray-900' : 'text-gray-600'}`}>
              Evolução Clínica
            </button>
          </div>

          {tab === 'odontogram' ? (
            <div className="bg-[#f9feff] rounded-xl border border-gray-200 p-6">
              {/* Condition selector */}
              <div className="flex flex-wrap gap-2 mb-6">
                {TOOTH_CONDITIONS.map(({ key, label, color }) => (
                  <button key={key}
                    onClick={() => setSelectedCondition(key)}
                    className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-medium border-2 transition cursor-pointer ${selectedCondition === key ? 'border-gray-900' : 'border-transparent hover:border-gray-200'}`}
                  >
                    <span className="w-3 h-3 rounded-full" style={{ backgroundColor: color }} />
                    {label}
                  </button>
                ))}
              </div>

              {/* Odontogram */}
              <div className="space-y-6">
                {TEETH.map((row, rowIdx) => (
                  <div key={rowIdx}>
                    <div className="flex justify-center gap-1 sm:gap-2">
                      {row.map((tooth, i) => {
                        const condition = odontogram[tooth] || 'healthy';
                        const condObj = TOOTH_CONDITIONS.find(c => c.key === condition);
                        return (
                          <div key={tooth} className="flex flex-col items-center">
                            {rowIdx === 0 && <span className="text-xs text-gray-500 mb-1">{tooth}</span>}
                            <button
                              onClick={() => setToothCondition(tooth)}
                              className="w-7 h-9 sm:w-9 sm:h-11 rounded-md border-2 border-gray-300 hover:border-gray-500 transition cursor-pointer flex items-center justify-center"
                              style={{ backgroundColor: condObj?.color + '30', borderColor: condObj?.color }}
                              title={`Dente ${tooth}: ${condObj?.label}`}
                            >
                              <span className="text-[10px] font-bold" style={{ color: condObj?.color }}>
                                {condition === 'missing' ? '✕' : condition === 'healthy' ? '' : condition.charAt(0).toUpperCase()}
                              </span>
                            </button>
                            {rowIdx === 1 && <span className="text-xs text-gray-500 mt-1">{tooth}</span>}
                            {i === 7 && rowIdx === 0 && <div className="absolute" />}
                          </div>
                        );
                      })}
                    </div>
                    {rowIdx === 0 && <div className="border-b border-gray-300 mt-3 mb-1" />}
                  </div>
                ))}
              </div>

              {/* Legend */}
              <div className="flex flex-wrap gap-4 mt-6 pt-4 border-t border-gray-100">
                {TOOTH_CONDITIONS.map(({ key, label, color }) => (
                  <div key={key} className="flex items-center gap-1.5 text-xs text-gray-600">
                    <span className="w-3 h-3 rounded-full" style={{ backgroundColor: color }} />
                    {label}
                  </div>
                ))}
              </div>
            </div>
          ) : (
            /* Evolution */
            <div className="space-y-4">
              <div className="flex justify-end">
                <button onClick={() => setShowEvolutionForm(!showEvolutionForm)}
                  className="flex items-center gap-2 px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white rounded-lg font-medium transition cursor-pointer">
                  <Plus className="w-4 h-4" /> Nova Evolução
                </button>
              </div>

              {showEvolutionForm && (
                <div className="bg-[#f9feff] rounded-xl border border-gray-200 p-6 space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Data</label>
                      <DatePicker value={evolutionForm.date} onChange={v => setEvolutionForm({...evolutionForm, date: v})} />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Dentista</label>
                      <select value={evolutionForm.doctor} onChange={e => setEvolutionForm({...evolutionForm, doctor: e.target.value})}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 outline-none">
                        <option value="">Selecione</option>
                        <option>Dr. Admin</option>
                        <option>Dra. Ana Silva</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Procedimento</label>
                      <input value={evolutionForm.procedure} onChange={e => setEvolutionForm({...evolutionForm, procedure: e.target.value})}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 outline-none" placeholder="Ex: Restauração dente 36" />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Notas Clínicas</label>
                    <textarea value={evolutionForm.notes} onChange={e => setEvolutionForm({...evolutionForm, notes: e.target.value})} rows={4}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 outline-none resize-none"
                      placeholder="Descreva o procedimento realizado, observações, etc." />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Anexos (radiografias, fotos)</label>
                    <FileUpload
                      maxFiles={5}
                      existingFiles={evolutionForm.files}
                      onUpload={(newFiles) => setEvolutionForm({...evolutionForm, files: [...evolutionForm.files, ...newFiles]})}
                    />
                    <FilePreview
                      files={evolutionForm.files}
                      onRemove={(i) => setEvolutionForm({...evolutionForm, files: evolutionForm.files.filter((_, idx) => idx !== i)})}
                    />
                  </div>
                  <div className="flex justify-end gap-3">
                    <button onClick={() => setShowEvolutionForm(false)} className="px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg font-medium transition cursor-pointer">Cancelar</button>
                    <button onClick={saveEvolution} disabled={!evolutionForm.doctor || !evolutionForm.notes}
                      className="px-4 py-2 bg-teal-600 hover:bg-teal-700 disabled:bg-gray-300 text-white rounded-lg font-medium transition cursor-pointer">Salvar</button>
                  </div>
                </div>
              )}

              {evolutions.length === 0 ? (
                <div className="bg-[#f9feff] rounded-xl border border-gray-200 p-12 text-center text-gray-500">
                  <FileText className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                  <p>Nenhuma evolução registrada para este paciente</p>
                </div>
              ) : (
                evolutions.map(evo => (
                  <div key={evo.id} className="bg-[#f9feff] rounded-xl border border-gray-200 p-5">
                    <div className="flex items-center gap-3 mb-2">
                      <span className="text-sm font-medium text-teal-700 bg-teal-50 px-2.5 py-0.5 rounded-full">{formatDate(evo.date)}</span>
                      <span className="text-sm text-gray-600">{evo.doctor}</span>
                      {evo.procedure && <span className="text-sm text-gray-500">• {evo.procedure}</span>}
                    </div>
                    <p className="text-gray-700 whitespace-pre-line">{evo.notes}</p>
                    {evo.files?.length > 0 && (
                      <div className="mt-3 pt-3 border-t border-gray-100">
                        <div className="flex items-center gap-1 text-xs text-gray-500 mb-2">
                          <Paperclip className="w-3 h-3" /> {evo.files.length} anexo(s)
                        </div>
                        <FilePreview files={evo.files} />
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
}
