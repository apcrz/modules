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

   useEffect(() => {
      loadConfigs();
   }, []);

   const loadConfigs = async () => {
      const data = await getConfigs();
      setConfigs(data);
   };

   const showToast = (msg: string) => {
      setToast(msg);
      setTimeout(() => setToast(null), 3000);
   };

   const handleSave = async () => {
      if (editingId) {
         await updateConfig({ ...form, id: editingId });
         showToast(`Conexão "${form.name}" atualizada.`);
      } else {
         await addConfig(form);
         showToast(`Conexão "${form.name}" salva.`);
      }
      setForm({ name: '', url: '', user: '', password: '' });
      setEditingId(null);
      loadConfigs();
   };

   const handleEdit = (cfg: Config) => {
      setForm(cfg);
      setEditingId(cfg.id!);
   };

   const handleDelete = async (id: number) => {
      await deleteConfig(id);
      showToast(`Conexão excluída.`);
      loadConfigs();
   };

   const handleTest = async (cfg: Config) => {
      try {
         showToast(`Testando conexão: ${cfg.name}...`);
         const resp = await fetch(cfg.url, {
            method: 'GET',
            headers: {
               Authorization: 'Basic ' + btoa(`${cfg.user}:${cfg.password}`),
            },
         });
         if (resp.ok) {
            showToast(`✅ Sucesso em ${cfg.name}`);
         } else {
            showToast(`❌ Erro ${resp.status} em ${cfg.name}`);
         }
      } catch (err: any) {
         showToast(`❌ Falha em ${cfg.name}: ${err.message}`);
      }
   };

   return (
      <div className="grid grid-cols-2 gap-6 relative">
         {/* Lista de configs */}
         <div className="space-y-2">
            <h2 className="text-xl font-bold mb-2">Conexões salvas</h2>
            <ul className="menu bg-base-200 rounded-box shadow divide-y">
               {configs.map((cfg) => (
                  <li key={cfg.id} className="flex items-center justify-between">
                     <span>{cfg.name}</span>
                     <div className="flex gap-2">
                        <button className="btn btn-xs" onClick={() => handleEdit(cfg)}>Editar</button>
                        <button className="btn btn-xs btn-outline" onClick={() => handleTest(cfg)}>Testar</button>
                        <button className="btn btn-xs btn-error" onClick={() => handleDelete(cfg.id!)}>Excluir</button>
                     </div>
                  </li>
               ))}
            </ul>
         </div>

         {/* Formulário */}
         <div className="card bg-base-200 shadow p-4 space-y-4">
            <h2 className="text-xl font-bold">
               {editingId ? 'Editar conexão' : 'Nova conexão'}
            </h2>
            <input
               type="text"
               placeholder="Nome da conexão"
               value={form.name}
               onChange={(e) => setForm({ ...form, name: e.target.value })}
               className="input input-bordered w-full"
            />
            <input
               type="text"
               placeholder="URL da API"
               value={form.url}
               onChange={(e) => setForm({ ...form, url: e.target.value })}
               className="input input-bordered w-full"
            />
            <input
               type="text"
               placeholder="Usuário"
               value={form.user}
               onChange={(e) => setForm({ ...form, user: e.target.value })}
               className="input input-bordered w-full"
            />
            <input
               type="password"
               placeholder="Senha"
               value={form.password}
               onChange={(e) => setForm({ ...form, password: e.target.value })}
               className="input input-bordered w-full"
            />
            <div className="flex gap-2">
               <button onClick={handleSave} className="btn btn-primary flex-1">
                  {editingId ? 'Atualizar' : 'Salvar'}
               </button>
               {editingId && (
                  <button
                     onClick={() => {
                        setForm({ name: '', url: '', user: '', password: '' });
                        setEditingId(null);
                     }}
                     className="btn flex-1"
                  >
                     Cancelar
                  </button>
               )}
            </div>
         </div>

         {/* Toast */}
         {toast && (
            <div className="toast toast-end toast-bottom z-[100]">
               <div className="alert alert-info">
                  <span>{toast}</span>
               </div>
            </div>
         )}
      </div>
   );
};
