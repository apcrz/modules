'use client';

import { useEffect, useState } from 'react';
import { getConfigs, addConfig, updateConfig, deleteConfig } from '@/utils/db';

interface Config {
   id?: number;
   name: string;
   url: string;
   user: string;
   password: string;
   bearerToken?: string;
}

export const ConfigManager = () => {
   const [configs, setConfigs] = useState<Config[]>([]);
   const [form, setForm] = useState<Config>({ name: '', url: '', user: '', password: '' });
   const [editingId, setEditingId] = useState<number | null>(null);
   const [toast, setToast] = useState<string | null>(null);
   const [loading, setLoading] = useState(false);
   const [testing, setTesting] = useState<number | null>(null);

   useEffect(() => {
      loadConfigs();
   }, []);

   const loadConfigs = async () => {
      setLoading(true);
      try {
         const data = await getConfigs();
         setConfigs(data);
      } catch (error) {
         showToast('Erro ao carregar conexões');
      } finally {
         setLoading(false);
      }
   };

   const showToast = (msg: string) => {
      setToast(msg);
      setTimeout(() => setToast(null), 3000);
   };

   const handleSave = async () => {
      if (!form.name || !form.url || !form.user || !form.password) {
         showToast('Preencha todos os campos obrigatórios');
         return;
      }

      try {
         if (editingId) {
            await updateConfig({ ...form, id: editingId });
            showToast(`Conexão "${form.name}" atualizada com sucesso!`);
         } else {
            await addConfig(form);
            showToast(`Conexão "${form.name}" salva com sucesso!`);
         }
         setForm({ name: '', url: '', user: '', password: '' });
         setEditingId(null);
         loadConfigs();
      } catch (error) {
         showToast('Erro ao salvar conexão');
      }
   };

   const handleEdit = (cfg: Config) => {
      setForm(cfg);
      setEditingId(cfg.id!);
   };

   const handleDelete = async (id: number) => {
      if (!confirm('Tem certeza que deseja excluir esta conexão?')) return;

      try {
         await deleteConfig(id);
         showToast('Conexão excluída com sucesso!');
         loadConfigs();
      } catch (error) {
         showToast('Erro ao excluir conexão');
      }
   };

   const handleTest = async (cfg: Config) => {
      setTesting(cfg.id!);
      try {
         showToast(`Testando conexão: ${cfg.name}...`);
         const resp = await fetch(cfg.url, {
            method: 'GET',
            headers: {
               Authorization: 'Basic ' + btoa(`${cfg.user}:${cfg.password}`),
            },
         });

         if (resp.ok) {
            showToast(`✅ Conexão "${cfg.name}" testada com sucesso!`);
         } else {
            showToast(`❌ Erro ${resp.status} na conexão "${cfg.name}"`);
         }
      } catch (err: any) {
         showToast(`❌ Falha na conexão "${cfg.name}": ${err.message}`);
      } finally {
         setTesting(null);
      }
   };

   return (
      <div className="max-h-screen p-6">
         <div className="max-w-6xl mx-auto">
            <div className="text-center mb-8">
               <h1 className="text-3xl font-bold mb-2">Gerenciador de Conexões API</h1>
               <p className="text-base-content/70">Configure e teste suas conexões com APIs externas</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
               <div className="card bg-base-100 shadow-xl h-fit">
                  <div className="card-body">
                     <div className="flex items-center justify-between mb-4">
                        <h2 className="card-title">Conexões Salvas</h2>
                        <span className="badge badge-primary badge-lg">
                           {configs.length} {configs.length === 1 ? 'conexão' : 'conexões'}
                        </span>
                     </div>

                     {loading ? (
                        <div className="flex justify-center py-8">
                           <span className="loading loading-spinner loading-lg text-primary"></span>
                        </div>
                     ) : configs.length === 0 ? (
                        <div className="text-center py-8 text-base-content/50">
                           <div className="text-4xl mb-2">🔌</div>
                           <p>Nenhuma conexão cadastrada</p>
                           <p className="text-sm mt-2">Use o formulário ao lado para criar uma nova conexão</p>
                        </div>
                     ) : (
                        <div className="space-y-3 max-h-[600px] overflow-y-auto">
                           {configs.map((cfg) => (
                              <div key={cfg.id} className="card bg-base-200 shadow-sm hover:shadow-md transition-shadow">
                                 <div className="card-body p-4">
                                    <div className="flex items-start justify-between">
                                       <div className="flex-1">
                                          <h3 className="card-title text-lg mb-1">{cfg.name}</h3>
                                          <p className="text-sm text-base-content/60 mb-2 truncate">{cfg.url}</p>
                                          <span className="badge badge-outline badge-sm">
                                             {cfg.user}
                                          </span>
                                       </div>
                                       <div className="flex gap-1 ml-3">
                                          <button
                                             onClick={() => handleEdit(cfg)}
                                             className="btn btn-sm btn-ghost btn-square"
                                             title="Editar conexão"
                                          >
                                             <span className="text-lg">✏️</span>
                                          </button>
                                          <button
                                             onClick={() => handleTest(cfg)}
                                             disabled={testing === cfg.id}
                                             className="btn btn-sm btn-ghost btn-square"
                                             title="Testar conexão"
                                          >
                                             {testing === cfg.id ? (
                                                <span className="loading loading-spinner loading-xs"></span>
                                             ) : (
                                                <span className="text-lg">🚀</span>
                                             )}
                                          </button>
                                          <button
                                             onClick={() => handleDelete(cfg.id!)}
                                             className="btn btn-sm btn-ghost btn-square text-error"
                                             title="Excluir conexão"
                                          >
                                             <span className="text-lg">🗑️</span>
                                          </button>
                                       </div>
                                    </div>
                                 </div>
                              </div>
                           ))}
                        </div>
                     )}
                  </div>
               </div>

               <div className="card bg-base-100 shadow-xl h-fit sticky top-6">
                  <div className="card-body">
                     <h2 className="card-title mb-4">
                        {editingId ? 'Editar Conexão' : 'Nova Conexão'}
                     </h2>

                     <div className="space-y-4">
                        {/* Nome da Conexão */}
                        <div className="grid grid-cols-1 items-center gap-2">
                           <label className="label pb-0">
                              <span className="label-text">Nome da Conexão *</span>
                           </label>
                           <input
                              type="text"
                              placeholder="Ex: API Produção"
                              value={form.name}
                              onChange={(e) => setForm({ ...form, name: e.target.value })}
                              className="input input-bordered w-full"
                           />
                        </div>

                        {/* URL da API */}
                        <div className="grid grid-cols-1 items-center gap-2">
                           <label className="label pb-0">
                              <span className="label-text">URL da API *</span>
                           </label>
                           <input
                              type="url"
                              placeholder="Ex: https://api.exemplo.com/v1"
                              value={form.url}
                              onChange={(e) => setForm({ ...form, url: e.target.value })}
                              className="input input-bordered w-full"
                           />
                        </div>

                        {/* Usuário e Senha */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                           <div className="grid grid-cols-1 items-center gap-2">
                              <label className="label pb-0">
                                 <span className="label-text">Usuário *</span>
                              </label>
                              <input
                                 type="text"
                                 placeholder="Seu usuário"
                                 value={form.user}
                                 onChange={(e) => setForm({ ...form, user: e.target.value })}
                                 className="input input-bordered w-full"
                              />
                           </div>
                           <div className="grid grid-cols-1 items-center gap-2">
                              <label className="label pb-0">
                                 <span className="label-text">Senha *</span>
                              </label>
                              <input
                                 type="password"
                                 placeholder="Sua senha"
                                 value={form.password}
                                 onChange={(e) => setForm({ ...form, password: e.target.value })}
                                 className="input input-bordered w-full"
                              />
                           </div>
                        </div>

                        <div className="flex gap-3 pt-4">
                           <button
                              onClick={handleSave}
                              disabled={!form.name || !form.url || !form.user || !form.password}
                              className="btn btn-primary flex-1 gap-2"
                           >
                              {editingId ? '💾 Atualizar' : '➕ Criar Conexão'}
                           </button>
                           {editingId && (
                              <button
                                 onClick={() => {
                                    setForm({ name: '', url: '', user: '', password: '' });
                                    setEditingId(null);
                                 }}
                                 className="btn btn-outline flex-1"
                              >
                                 Cancelar
                              </button>
                           )}
                        </div>
                     </div>

                     {editingId && (
                        <div className="alert alert-warning mt-4">
                           <div>
                              <span>⚠️ Editando conexão existente</span>
                           </div>
                        </div>
                     )}
                  </div>
               </div>
            </div>
         </div>

         {toast && (
            <div className="toast toast-end toast-bottom z-50">
               <div className={`alert ${toast.includes('✅') ? 'alert-success' :
                     toast.includes('❌') ? 'alert-error' :
                        'alert-info'
                  }`}>
                  <span>{toast}</span>
               </div>
            </div>
         )}
      </div>
   );
};