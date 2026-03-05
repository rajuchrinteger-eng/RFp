import React, { useState } from 'react';
import { ServiceItem, Customer, ProposalTemplate, CategoryConfig, SectionConfig } from '../types';
import { Edit2, Save, PlusCircle, Trash2, Box, Users, FileText, X, ArrowLeft, ArrowRight, ChevronDown, Target, Eye, EyeOff, Mail, Upload, Image as ImageIcon, Settings, Layers, Download } from 'lucide-react';
import { CATEGORY_ICONS } from '../constants';
import PDFGenerator from './PDFGenerator';

interface AdminPanelProps {
  services: ServiceItem[];
  setServices: React.Dispatch<React.SetStateAction<ServiceItem[]>>;
  customers: Customer[];
  setCustomers: React.Dispatch<React.SetStateAction<Customer[]>>;
  templates: ProposalTemplate[];
  setTemplates: React.Dispatch<React.SetStateAction<ProposalTemplate[]>>;
  activeTemplateId: string;
  setActiveTemplateId: React.Dispatch<React.SetStateAction<string>>;
  categories: CategoryConfig[];
  setCategories: React.Dispatch<React.SetStateAction<CategoryConfig[]>>;
  sections: SectionConfig[];
  setSections: React.Dispatch<React.SetStateAction<SectionConfig[]>>;
}

const AdminPanel: React.FC<AdminPanelProps> = ({ 
  services, setServices, 
  customers, setCustomers,
  templates, setTemplates,
  activeTemplateId, setActiveTemplateId,
  categories, setCategories,
  sections, setSections
}) => {
  const [activeTab, setActiveTab] = useState<'services' | 'customers' | 'templates'>('services');
  const [adminCategory, setAdminCategory] = useState<string | null>(null);
  const [expandedSection, setExpandedSection] = useState<string | null>(null);
  const [expandedOrganicSub, setExpandedOrganicSub] = useState<string | null>(null);
  const [modalType, setModalType] = useState<'service' | 'category' | 'section' | 'template' | 'customer' | null>(null);
  const [editForm, setEditForm] = useState<any>({});
  const [isAddingNew, setIsAddingNew] = useState(false);
  const [editingTemplateId, setEditingTemplateId] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);

  const getActiveCategorySections = () => {
    return sections.filter(s => s.categoryId === adminCategory);
  };

  const getFilteredServices = (sectionId: string) => {
    return services.filter(s => {
       if (s.category !== adminCategory) return false;
       const sub = s.subcategory;
       
       if (adminCategory === 'Content & Creative') {
          if (sectionId === 'Website') return sub.includes('Website');
          if (sectionId === 'Marketplace') return sub.includes('Marketplace');
          if (sectionId === 'Social Media') return sub.includes('Social Media');
          if (sectionId === 'Branding') return sub.includes('Branding');
          if (sectionId === 'Performance Creatives') return sub.includes('Performance Creatives');
          if (sectionId === 'Short Video Formats') return sub.includes('Short Video');
          if (sectionId === 'AI Production') return sub.includes('AI Production');
       }
       
       if (adminCategory === 'Marketing') {
          if (sectionId === 'Organic Marketing') return sub.startsWith('Organic');
          return sub === sectionId;
       }

       return sub === sectionId;
    });
  };

  const startEdit = (item: any, type: 'service' | 'category' | 'section') => {
    setEditingId(item.id);
    setEditForm({ ...item });
    setModalType(type);
    setIsAddingNew(true);
  };

  const deleteItem = (id: string, type: 'service' | 'category' | 'section') => {
    if (window.confirm(`Are you sure you want to delete this ${type}?`)) {
      if (type === 'service') setServices(prev => prev.filter(s => s.id !== id));
      if (type === 'category') setCategories(prev => prev.filter(c => c.id !== id));
      if (type === 'section') setSections(prev => prev.filter(s => s.id !== id));
    }
  };

  const toggleVisibility = (id: string, type: 'service' | 'category' | 'section') => {
    if (type === 'service') setServices(prev => prev.map(s => s.id === id ? { ...s, active: !s.active } : s));
    if (type === 'category') setCategories(prev => prev.map(c => c.id === id ? { ...c, active: !c.active } : c));
    if (type === 'section') setSections(prev => prev.map(s => s.id === id ? { ...s, active: !s.active } : s));
  };

  const handleSave = () => {
    if (modalType === 'service') {
      if (!editForm.name || !editForm.category || !editForm.subcategory) {
        alert('Please fill in all required fields');
        return;
      }
      if (editingId) {
        setServices(prev => prev.map(s => s.id === editingId ? { ...s, ...editForm } : s));
      } else {
        const newService: ServiceItem = {
          id: `svc-${Date.now()}`,
          name: editForm.name || '',
          category: editForm.category || '',
          subcategory: editForm.subcategory || '',
          unit: editForm.unit || 'Unit',
          price: editForm.price || 0,
          monthlyPrice: editForm.monthlyPrice || 0,
          deliverables: editForm.deliverables || '',
          description: editForm.description || '',
          active: true,
        };
        setServices(prev => [...prev, newService]);
      }
    } else if (modalType === 'category') {
      if (!editForm.id) {
        alert('Please fill in the Category ID');
        return;
      }
      if (editingId) {
        setCategories(prev => prev.map(c => c.id === editingId ? { ...c, ...editForm } : c));
      } else {
        const newCat: CategoryConfig = {
          id: editForm.id,
          iconName: editForm.iconName || 'Box',
          color: editForm.color || 'bg-gray-100 text-gray-600',
          desc: editForm.desc || '',
          active: true,
        };
        setCategories(prev => [...prev, newCat]);
      }
    } else if (modalType === 'section') {
      if (!editForm.id || !editForm.label) {
        alert('Please fill in all required fields');
        return;
      }
      if (editingId) {
        setSections(prev => prev.map(s => s.id === editingId ? { ...s, ...editForm } : s));
      } else {
        const newSection: SectionConfig = {
          id: editForm.id,
          label: editForm.label,
          iconName: editForm.iconName || 'Box',
          desc: editForm.desc || '',
          active: true,
          categoryId: adminCategory || '',
        };
        setSections(prev => [...prev, newSection]);
      }
    }
    setIsAddingNew(false);
    setEditingId(null);
    setEditForm({});
  };

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-8 animate-fade-in">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center border-b pb-6 gap-4">
        <div>
          <h2 className="text-3xl font-bold text-gray-900">Admin Dashboard</h2>
          <p className="text-gray-500">Manage your service catalog and client records</p>
        </div>
        <div className="flex bg-gray-100 p-1 rounded-xl">
          <button 
            onClick={() => { setActiveTab('services'); setAdminCategory(null); }}
            className={`px-4 py-2 rounded-lg text-sm font-bold transition-all flex items-center gap-2 ${activeTab === 'services' ? 'bg-white shadow-sm text-indigo-600' : 'text-gray-500 hover:text-gray-700'}`}
          >
            <Box size={16} /> Services
          </button>
          <button 
            onClick={() => setActiveTab('customers')}
            className={`px-4 py-2 rounded-lg text-sm font-bold transition-all flex items-center gap-2 ${activeTab === 'customers' ? 'bg-white shadow-sm text-indigo-600' : 'text-gray-500 hover:text-gray-700'}`}
          >
            <Users size={16} /> Customers
          </button>
          <button 
            onClick={() => setActiveTab('templates')}
            className={`px-4 py-2 rounded-lg text-sm font-bold transition-all flex items-center gap-2 ${activeTab === 'templates' ? 'bg-white shadow-sm text-indigo-600' : 'text-gray-500 hover:text-gray-700'}`}
          >
            <FileText size={16} /> Templates
          </button>
        </div>
      </div>

      {activeTab === 'services' && !adminCategory && (
        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <h3 className="text-xl font-bold text-gray-800">Service Categories</h3>
            <button 
              onClick={() => { setModalType('category'); setEditForm({}); setIsAddingNew(true); }}
              className="bg-indigo-600 text-white px-4 py-2 rounded-lg font-bold hover:bg-indigo-700 transition-all flex items-center gap-2 shadow-md"
            >
              <PlusCircle size={18} /> Add New Category
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {categories.map((cat) => {
              const Icon = CATEGORY_ICONS[cat.iconName] || CATEGORY_ICONS.Box;
              return (
                <div key={cat.id} className={`group bg-white rounded-2xl p-8 shadow-sm hover:shadow-xl border transition-all flex flex-col items-start relative ${!cat.active ? 'opacity-60 grayscale' : 'border-gray-100'}`}>
                  <div className="absolute top-4 right-4 flex gap-2 transition-opacity">
                    <button onClick={() => toggleVisibility(cat.id, 'category')} className="p-2 bg-gray-100 text-gray-600 rounded-lg hover:bg-gray-200 shadow-sm" title="Toggle Visibility">
                      {cat.active ? <Eye size={16} /> : <EyeOff size={16} />}
                    </button>
                    <button onClick={() => startEdit(cat, 'category')} className="p-2 bg-blue-100 text-blue-600 rounded-lg hover:bg-blue-200 shadow-sm" title="Edit Category">
                      <Edit2 size={16} />
                    </button>
                    <button onClick={() => deleteItem(cat.id, 'category')} className="p-2 bg-red-100 text-red-600 rounded-lg hover:bg-red-200 shadow-sm" title="Delete Category">
                      <Trash2 size={16} />
                    </button>
                  </div>
                  <div onClick={() => setAdminCategory(cat.id)} className="cursor-pointer w-full">
                    <div className={`p-4 rounded-xl mb-6 ${cat.color} group-hover:scale-110 transition-transform w-fit`}><Icon size={32} /></div>
                    <h2 className="text-2xl font-bold text-gray-900 mb-3 group-hover:text-indigo-600 transition-colors uppercase tracking-tight">{cat.id}</h2>
                    <p className="text-gray-500 mb-6 flex-1">{cat.desc}</p>
                    <div className="flex items-center text-indigo-600 font-bold group-hover:translate-x-2 transition-transform">Manage Category <ArrowRight size={18} className="ml-2" /></div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {activeTab === 'services' && adminCategory && (
        <div className="space-y-6">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
            <div className="flex items-center gap-4">
              <button onClick={() => setAdminCategory(null)} className="p-2 hover:bg-white rounded-full transition-colors text-gray-500 hover:text-indigo-600"><ArrowLeft size={24} /></button>
              <div>
                <span className="text-sm text-gray-500 font-medium uppercase tracking-wider">Managing Category</span>
                <h1 className="text-3xl font-bold text-gray-900">{adminCategory}</h1>
              </div>
            </div>
            <button 
              onClick={() => { setModalType('section'); setEditForm({ categoryId: adminCategory }); setIsAddingNew(true); }}
              className="bg-indigo-600 text-white px-4 py-2 rounded-lg font-bold hover:bg-indigo-700 transition-all flex items-center gap-2 shadow-md"
            >
              <PlusCircle size={18} /> Add New Section
            </button>
          </div>

          <div className="space-y-4">
            {getActiveCategorySections().map((section) => {
              const sectionServices = getFilteredServices(section.id);
              const isExpanded = expandedSection === section.id;
              const Icon = CATEGORY_ICONS[section.iconName] || CATEGORY_ICONS.Box;
              
              return (
                <div key={section.id} className={`bg-white rounded-xl shadow-sm border transition-all duration-300 ${isExpanded ? 'ring-2 ring-indigo-100 shadow-md' : 'hover:shadow-md'} ${!section.active ? 'opacity-60 grayscale' : 'border-gray-200'}`}>
                  <div className="p-6 flex justify-between items-center bg-white relative group">
                    <div onClick={() => setExpandedSection(isExpanded ? null : section.id)} className="flex items-center gap-4 cursor-pointer flex-1">
                      <div className={`p-3 rounded-full ${isExpanded ? 'bg-indigo-100 text-indigo-600' : 'bg-gray-100 text-gray-600'}`}><Icon size={24} /></div>
                      <div>
                        <h3 className={`font-bold text-lg uppercase tracking-tight ${isExpanded ? 'text-indigo-900' : 'text-gray-900'}`}>{section.label}</h3>
                        <p className="text-sm text-gray-500">{section.desc}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="flex gap-2 transition-opacity mr-4">
                        <button onClick={() => toggleVisibility(section.id, 'section')} className="p-2 bg-gray-100 text-gray-600 rounded-lg hover:bg-gray-200 shadow-sm" title="Toggle Visibility">
                          {section.active ? <Eye size={16} /> : <EyeOff size={16} />}
                        </button>
                        <button onClick={() => startEdit(section, 'section')} className="p-2 bg-blue-100 text-blue-600 rounded-lg hover:bg-blue-200 shadow-sm" title="Edit Section">
                          <Edit2 size={16} />
                        </button>
                        <button onClick={() => deleteItem(section.id, 'section')} className="p-2 bg-red-100 text-red-600 rounded-lg hover:bg-red-200 shadow-sm" title="Delete Section">
                          <Trash2 size={16} />
                        </button>
                      </div>
                      <div onClick={() => setExpandedSection(isExpanded ? null : section.id)} className={`text-gray-400 transition-transform duration-300 cursor-pointer ${isExpanded ? 'rotate-180 text-indigo-500' : ''}`}><ChevronDown size={24} /></div>
                    </div>
                  </div>
                  
                  {isExpanded && (
                    <div className="p-6 pt-0 border-t border-gray-100 animate-fade-in bg-gray-50/50">
                      <div className="flex justify-between items-center py-4">
                        <h4 className="font-bold text-gray-700">Services in {section.label}</h4>
                        <button 
                          onClick={(e) => { e.stopPropagation(); setModalType('service'); setEditForm({ category: adminCategory, subcategory: section.id }); setIsAddingNew(true); }}
                          className="bg-indigo-600 text-white px-3 py-1.5 rounded-lg text-xs font-bold hover:bg-indigo-700 flex items-center gap-2"
                        >
                          <PlusCircle size={14} /> Add New Service
                        </button>
                      </div>
                      
                      <div className="grid grid-cols-1 gap-4">
                        {sectionServices.map(service => (
                          <div key={service.id} className={`bg-white p-4 rounded-xl border border-gray-200 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4 ${!service.active ? 'opacity-60 grayscale' : ''}`}>
                            <div className="flex-1">
                              <div className="font-bold text-gray-900">{service.name}</div>
                              <div className="text-xs text-gray-500 flex gap-4 mt-1">
                                {service.price > 0 && <span>One-time: ₹{service.price.toLocaleString()}</span>}
                                {service.monthlyPrice ? <span className="text-indigo-600 font-bold">Monthly: ₹{service.monthlyPrice.toLocaleString()}</span> : null}
                              </div>
                            </div>
                            
                            <div className="flex gap-2">
                              <button onClick={() => toggleVisibility(service.id, 'service')} className="p-2 bg-gray-100 text-gray-600 rounded-lg hover:bg-gray-200 shadow-sm" title="Toggle Visibility">
                                {service.active ? <Eye size={18} /> : <EyeOff size={18} />}
                              </button>
                              <button onClick={() => startEdit(service, 'service')} className="p-2 bg-blue-100 text-blue-600 rounded-lg hover:bg-blue-200 transition-colors shadow-sm" title="Edit Service"><Edit2 size={18} /></button>
                              <button onClick={() => deleteItem(service.id, 'service')} className="p-2 bg-red-100 text-red-600 rounded-lg hover:bg-red-200 transition-colors shadow-sm" title="Delete Service"><Trash2 size={18} /></button>
                            </div>
                          </div>
                        ))}
                        {sectionServices.length === 0 && (
                          <p className="text-center py-8 text-gray-400 italic text-sm">No services found in this section.</p>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Management Modal */}
      {isAddingNew && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl overflow-hidden animate-bounce-in">
            <div className="p-6 border-b flex justify-between items-center bg-gray-50">
              <h3 className="text-xl font-bold text-gray-900">
                {editingId ? 'Edit' : 'Add New'} {modalType ? modalType.charAt(0).toUpperCase() + modalType.slice(1) : ''}
              </h3>
              <button onClick={() => setIsAddingNew(false)} className="p-2 hover:bg-gray-200 rounded-full transition-colors"><X size={20} /></button>
            </div>
            <div className="p-6 space-y-6">
              {modalType === 'service' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <div>
                      <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">Service Name *</label>
                      <input type="text" value={editForm.name || ''} onChange={(e) => setEditForm({...editForm, name: e.target.value})} className="w-full border border-gray-200 p-3 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500" placeholder="e.g. Premium Logo Design" />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">Category *</label>
                      <select value={editForm.category || ''} onChange={(e) => setEditForm({...editForm, category: e.target.value})} className="w-full border border-gray-200 p-3 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500">
                        <option value="">Select Category</option>
                        {categories.map(c => <option key={c.id} value={c.id}>{c.id}</option>)}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">Subcategory / Section *</label>
                      <select 
                        value={editForm.subcategory || ''} 
                        onChange={(e) => setEditForm({...editForm, subcategory: e.target.value})} 
                        className="w-full border border-gray-200 p-3 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500"
                      >
                        <option value="">Select Section</option>
                        {sections.filter(s => s.categoryId === editForm.category).map(s => (
                          <option key={s.id} value={s.id}>{s.label}</option>
                        ))}
                        <option value="custom">+ Add Custom Subcategory</option>
                      </select>
                      {editForm.subcategory === 'custom' && (
                        <input 
                          type="text" 
                          onChange={(e) => setEditForm({...editForm, subcategory: e.target.value})} 
                          className="w-full border border-gray-200 p-3 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500 mt-2" 
                          placeholder="Enter custom subcategory" 
                        />
                      )}
                    </div>
                  </div>
                  <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">One-time Price</label>
                        <input type="number" value={editForm.price || 0} onChange={(e) => setEditForm({...editForm, price: Number(e.target.value)})} className="w-full border border-gray-200 p-3 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500" />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">Monthly Price</label>
                        <input type="number" value={editForm.monthlyPrice || 0} onChange={(e) => setEditForm({...editForm, monthlyPrice: Number(e.target.value)})} className="w-full border border-gray-200 p-3 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500" />
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">Unit</label>
                      <input type="text" value={editForm.unit || 'Unit'} onChange={(e) => setEditForm({...editForm, unit: e.target.value})} className="w-full border border-gray-200 p-3 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500" />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">Deliverables</label>
                      <textarea value={editForm.deliverables || ''} onChange={(e) => setEditForm({...editForm, deliverables: e.target.value})} className="w-full border border-gray-200 p-3 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500 h-20 resize-none" />
                    </div>
                  </div>
                </div>
              )}

              {modalType === 'category' && (
                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">Category ID (Unique Name) *</label>
                    <input type="text" value={editForm.id || ''} onChange={(e) => setEditForm({...editForm, id: e.target.value})} className="w-full border border-gray-200 p-3 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500" placeholder="e.g. Marketing" disabled={!!editingId} />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">Description</label>
                    <input type="text" value={editForm.desc || ''} onChange={(e) => setEditForm({...editForm, desc: e.target.value})} className="w-full border border-gray-200 p-3 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500" />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">Icon Name</label>
                      <select value={editForm.iconName || 'Box'} onChange={(e) => setEditForm({...editForm, iconName: e.target.value})} className="w-full border border-gray-200 p-3 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500">
                        {Object.keys(CATEGORY_ICONS).map(name => <option key={name} value={name}>{name}</option>)}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">Color Class</label>
                      <input type="text" value={editForm.color || 'bg-indigo-100 text-indigo-600'} onChange={(e) => setEditForm({...editForm, color: e.target.value})} className="w-full border border-gray-200 p-3 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500" />
                    </div>
                  </div>
                </div>
              )}

              {modalType === 'section' && (
                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">Section ID (Internal) *</label>
                    <input type="text" value={editForm.id || ''} onChange={(e) => setEditForm({...editForm, id: e.target.value})} className="w-full border border-gray-200 p-3 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500" placeholder="e.g. Organic Marketing" disabled={!!editingId} />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">Display Label *</label>
                    <input type="text" value={editForm.label || ''} onChange={(e) => setEditForm({...editForm, label: e.target.value})} className="w-full border border-gray-200 p-3 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500" />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">Description</label>
                    <input type="text" value={editForm.desc || ''} onChange={(e) => setEditForm({...editForm, desc: e.target.value})} className="w-full border border-gray-200 p-3 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500" />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">Icon Name</label>
                    <select value={editForm.iconName || 'Box'} onChange={(e) => setEditForm({...editForm, iconName: e.target.value})} className="w-full border border-gray-200 p-3 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500">
                      {Object.keys(CATEGORY_ICONS).map(name => <option key={name} value={name}>{name}</option>)}
                    </select>
                  </div>
                </div>
              )}
              {modalType === 'customer' && (
                <div className="space-y-6">
                  <div className="grid grid-cols-2 gap-6">
                    <div className="space-y-4">
                      <h4 className="font-bold text-gray-900 border-b pb-2">Client Information</h4>
                      <div>
                        <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest">Company Name</label>
                        <p className="text-gray-900 font-medium">{editForm.companyName}</p>
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest">Contact Person</label>
                        <p className="text-gray-900">{editForm.contactPerson}</p>
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest">Email Address</label>
                        <p className="text-gray-900">{editForm.email}</p>
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest">Mobile Number</label>
                        <p className="text-gray-900">{editForm.mobile}</p>
                      </div>
                    </div>
                    <div className="space-y-4">
                      <h4 className="font-bold text-gray-900 border-b pb-2">Proposal Activity</h4>
                      <div>
                        <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest">Total Proposals</label>
                        <p className="text-gray-900">{editForm.proposalCount}</p>
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest">Joined Date</label>
                        <p className="text-gray-900">{editForm.joinedDate}</p>
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest">Last Downloaded</label>
                        <p className="text-gray-900">{editForm.lastDownloaded || 'N/A'}</p>
                      </div>
                    </div>
                  </div>
                  
                  {editForm.lastCart && editForm.lastCart.length > 0 && (
                    <div className="space-y-4">
                      <h4 className="font-bold text-gray-900 border-b pb-2">Last Proposal Items</h4>
                      <div className="bg-gray-50 rounded-xl overflow-hidden border border-gray-100">
                        <table className="w-full text-left text-sm">
                          <thead className="bg-gray-100">
                            <tr>
                              <th className="px-4 py-2 font-bold text-gray-600">Service</th>
                              <th className="px-4 py-2 font-bold text-gray-600 text-center">Qty</th>
                              <th className="px-4 py-2 font-bold text-gray-600 text-right">Total</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-gray-200">
                            {editForm.lastCart.map((item: any, idx: number) => (
                              <tr key={idx}>
                                <td className="px-4 py-2 text-gray-700">{item.name}</td>
                                <td className="px-4 py-2 text-gray-700 text-center">{item.quantity}</td>
                                <td className="px-4 py-2 text-gray-700 text-right">₹{(item.price * item.quantity).toLocaleString()}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
            <div className="p-6 bg-gray-50 border-t flex justify-end gap-3">
              <button onClick={() => setIsAddingNew(false)} className="px-6 py-2.5 rounded-xl font-bold text-gray-600 hover:bg-gray-200 transition-all">
                {modalType === 'customer' ? 'Close' : 'Cancel'}
              </button>
              {modalType !== 'customer' && (
                <button onClick={handleSave} className="px-6 py-2.5 bg-indigo-600 text-white rounded-xl font-bold hover:bg-indigo-700 transition-all shadow-lg">
                  {editingId ? 'Update' : 'Create'} {modalType}
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'customers' && (
        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <div>
              <h3 className="text-xl font-bold text-gray-800">Customer Records</h3>
              <p className="text-gray-500 text-sm">Track users who have generated proposals</p>
            </div>
            <div className="bg-indigo-50 text-indigo-700 px-4 py-2 rounded-lg font-bold text-sm border border-indigo-100">
              Total Customers: {customers.length}
            </div>
          </div>
          
          <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-200">
                  <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-widest">Company / Contact</th>
                  <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-widest">Contact Details</th>
                  <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-widest text-center">Proposals</th>
                  <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-widest">Activity</th>
                  <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-widest text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {customers.map((customer) => (
                  <tr key={customer.id} className="hover:bg-gray-50/50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="font-bold text-gray-900">{customer.companyName}</div>
                      <div className="text-sm text-gray-500">{customer.contactPerson}</div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm text-gray-700 flex items-center gap-2"><Mail size={14} className="text-gray-400" /> {customer.email}</div>
                      <div className="text-sm text-gray-700 flex items-center gap-2"><Target size={14} className="text-gray-400" /> {customer.mobile}</div>
                    </td>
                    <td className="px-6 py-4 text-center">
                      <span className="bg-indigo-100 text-indigo-700 px-3 py-1 rounded-full text-xs font-bold">
                        {customer.proposalCount}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-xs text-gray-500">Joined: {customer.joinedDate}</div>
                      {customer.lastDownloaded && (
                        <div className="text-xs text-indigo-500 font-medium mt-1">Last: {customer.lastDownloaded}</div>
                      )}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex justify-end gap-2">
                        <button 
                          onClick={() => {
                            setEditForm(customer);
                            setModalType('customer');
                            setIsAddingNew(true);
                          }}
                          className="p-2 text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
                          title="View Details"
                        >
                          <Eye size={18} />
                        </button>
                        {customer.lastCart && customer.lastCart.length > 0 && (
                          <div className="scale-75 origin-right">
                            <PDFGenerator 
                              cart={customer.lastCart} 
                              clientInfo={{
                                companyName: customer.companyName,
                                contactPerson: customer.contactPerson,
                                email: customer.email,
                                phone: customer.mobile,
                                address: '',
                                date: customer.lastDownloaded?.split(' ')[0] || customer.joinedDate.split(' ')[0]
                              }}
                              executiveSummary={customer.lastExecutiveSummary}
                              config={templates.find(t => t.id === activeTemplateId) || templates[0]}
                            />
                          </div>
                        )}
                        <button 
                          onClick={() => {
                            if (window.confirm('Are you sure you want to delete this customer record?')) {
                              setCustomers(prev => prev.filter(c => c.id !== customer.id));
                            }
                          }}
                          className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                          title="Delete Record"
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {customers.length === 0 && (
                  <tr>
                    <td colSpan={5} className="px-6 py-12 text-center text-gray-400 italic">
                      No customer records found yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'templates' && (
        <div className="space-y-6">
          {!editingTemplateId ? (
            <>
              <div className="flex justify-between items-center">
                <div>
                  <h3 className="text-xl font-bold text-gray-800">Proposal Templates</h3>
                  <p className="text-gray-500 text-sm">Manage multiple proposal layouts and content</p>
                </div>
                <button 
                  onClick={() => {
                    const newId = `tpl-${Date.now()}`;
                    const newTemplate: ProposalTemplate = {
                      ...templates[0],
                      id: newId,
                      name: 'New Template',
                    };
                    setTemplates([...templates, newTemplate]);
                    setEditingTemplateId(newId);
                  }}
                  className="bg-indigo-600 text-white px-4 py-2 rounded-lg font-bold hover:bg-indigo-700 transition-all flex items-center gap-2 shadow-md"
                >
                  <PlusCircle size={18} /> Create New Template
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {templates.map((template) => (
                  <div 
                    key={template.id} 
                    className={`bg-white rounded-2xl border-2 p-6 transition-all relative group ${activeTemplateId === template.id ? 'border-indigo-500 shadow-lg ring-1 ring-indigo-500' : 'border-gray-100 hover:border-indigo-200 shadow-sm'}`}
                  >
                    {activeTemplateId === template.id && (
                      <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-indigo-500 text-white text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-widest shadow-sm">
                        Active Template
                      </div>
                    )}
                    
                    <div className="flex justify-between items-start mb-4">
                      <div className="p-3 bg-gray-50 rounded-xl text-indigo-600">
                        <FileText size={24} />
                      </div>
                      <div className="flex gap-1">
                        <button 
                          onClick={() => setEditingTemplateId(template.id)}
                          className="p-2 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
                          title="Edit Template"
                        >
                          <Edit2 size={18} />
                        </button>
                        {templates.length > 1 && (
                          <button 
                            onClick={() => {
                              if (window.confirm('Delete this template?')) {
                                const newTemplates = templates.filter(t => t.id !== template.id);
                                setTemplates(newTemplates);
                                if (activeTemplateId === template.id) setActiveTemplateId(newTemplates[0].id);
                              }
                            }}
                            className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                            title="Delete Template"
                          >
                            <Trash2 size={18} />
                          </button>
                        )}
                      </div>
                    </div>

                    <h4 className="font-bold text-gray-900 mb-1">{template.name}</h4>
                    <p className="text-xs text-gray-500 mb-6 line-clamp-2">{template.headerTitle}</p>

                    <div className="flex items-center justify-between mt-auto pt-4 border-t border-gray-50">
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-full" style={{ backgroundColor: template.accentColor }}></div>
                        <span className="text-[10px] font-mono text-gray-400 uppercase">{template.accentColor}</span>
                      </div>
                      <button 
                        onClick={() => setActiveTemplateId(template.id)}
                        disabled={activeTemplateId === template.id}
                        className={`text-xs font-bold px-4 py-2 rounded-lg transition-all ${activeTemplateId === template.id ? 'bg-indigo-50 text-indigo-600 cursor-default' : 'bg-gray-100 text-gray-600 hover:bg-indigo-600 hover:text-white'}`}
                      >
                        {activeTemplateId === template.id ? 'Currently Active' : 'Set as Active'}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div className="space-y-6">
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-4">
                  <button onClick={() => setEditingTemplateId(null)} className="p-2 hover:bg-gray-100 rounded-full transition-colors text-gray-500"><ArrowLeft size={24} /></button>
                  <div>
                    <h3 className="text-xl font-bold text-gray-800">Editing: {templates.find(t => t.id === editingTemplateId)?.name}</h3>
                    <p className="text-gray-500 text-sm">Customize template content and branding</p>
                  </div>
                </div>
                <button 
                  onClick={() => {
                    setEditingTemplateId(null);
                    alert('Template saved successfully!');
                  }}
                  className="bg-indigo-600 text-white px-6 py-2.5 rounded-xl font-bold hover:bg-indigo-700 transition-all shadow-lg flex items-center gap-2"
                >
                  <Save size={18} /> Save & Close
                </button>
              </div>

              {(() => {
                const tIndex = templates.findIndex(t => t.id === editingTemplateId);
                if (tIndex === -1) return null;
                const template = templates[tIndex];
                const updateTemplate = (updates: Partial<ProposalTemplate>) => {
                  const newTemplates = [...templates];
                  newTemplates[tIndex] = { ...template, ...updates };
                  setTemplates(newTemplates);
                };

                return (
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    <div className="space-y-6">
                      <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm space-y-4">
                        <h4 className="font-bold text-gray-900 flex items-center gap-2 border-b pb-3">
                          <Settings size={18} className="text-indigo-600" /> General Settings
                        </h4>
                        <div className="space-y-4">
                          <div>
                            <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">Internal Template Name</label>
                            <input 
                              type="text" 
                              value={template.name} 
                              onChange={(e) => updateTemplate({ name: e.target.value })}
                              className="w-full border border-gray-200 p-3 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">Proposal Header Title (PDF)</label>
                            <input 
                              type="text" 
                              value={template.headerTitle} 
                              onChange={(e) => updateTemplate({ headerTitle: e.target.value })}
                              className="w-full border border-gray-200 p-3 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500"
                            />
                          </div>
                        </div>
                      </div>

                      <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm space-y-4">
                        <h4 className="font-bold text-gray-900 flex items-center gap-2 border-b pb-3">
                          <ImageIcon size={18} className="text-indigo-600" /> Branding
                        </h4>
                        <div className="space-y-4">
                          <div>
                            <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">Company Logo</label>
                            <div className="flex flex-col gap-4">
                              {template.logoUrl ? (
                                <div className="relative w-full h-32 bg-gray-50 rounded-xl border border-dashed border-gray-200 flex items-center justify-center overflow-hidden group">
                                  <img src={template.logoUrl} alt="Logo Preview" className="max-w-full max-h-full object-contain" />
                                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                                     <button 
                                       onClick={() => updateTemplate({ logoUrl: '' })}
                                       className="bg-white text-red-500 p-2 rounded-lg hover:bg-red-50"
                                     >
                                       <Trash2 size={18} />
                                     </button>
                                  </div>
                                </div>
                              ) : (
                                <label className="w-full h-32 bg-gray-50 rounded-xl border-2 border-dashed border-gray-200 flex flex-col items-center justify-center gap-2 cursor-pointer hover:bg-gray-100 hover:border-indigo-300 transition-all text-gray-400">
                                  <Upload size={24} />
                                  <span className="text-xs font-bold uppercase tracking-widest">Upload Logo</span>
                                  <input 
                                    type="file" 
                                    accept="image/*" 
                                    className="hidden" 
                                    onChange={(e) => {
                                      const file = e.target.files?.[0];
                                      if (file) {
                                        const reader = new FileReader();
                                        reader.onloadend = () => {
                                          updateTemplate({ logoUrl: reader.result as string });
                                        };
                                        reader.readAsDataURL(file);
                                      }
                                    }}
                                  />
                                </label>
                              )}
                            </div>
                          </div>
                          <div>
                            <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">Accent Color</label>
                            <div className="flex gap-3">
                              <input 
                                type="color" 
                                value={template.accentColor} 
                                onChange={(e) => updateTemplate({ accentColor: e.target.value })}
                                className="h-12 w-12 rounded-lg cursor-pointer border-none"
                              />
                              <input 
                                type="text" 
                                value={template.accentColor} 
                                onChange={(e) => updateTemplate({ accentColor: e.target.value })}
                                className="flex-1 border border-gray-200 p-3 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500 font-mono uppercase"
                              />
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm space-y-4">
                        <h4 className="font-bold text-gray-900 flex items-center gap-2 border-b pb-3">
                          <Mail size={18} className="text-indigo-600" /> Contact & Address
                        </h4>
                        <div className="space-y-4">
                          <div className="grid grid-cols-2 gap-4">
                            <div>
                              <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">Contact Email</label>
                              <input 
                                type="email" 
                                value={template.contactEmail} 
                                onChange={(e) => updateTemplate({ contactEmail: e.target.value })}
                                className="w-full border border-gray-200 p-3 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500"
                              />
                            </div>
                            <div>
                              <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">Contact Phone</label>
                              <input 
                                type="text" 
                                value={template.contactPhone} 
                                onChange={(e) => updateTemplate({ contactPhone: e.target.value })}
                                className="w-full border border-gray-200 p-3 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500"
                              />
                            </div>
                          </div>
                          <div>
                            <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">Sender Address</label>
                            <textarea 
                              value={template.senderAddress.join('\n')} 
                              onChange={(e) => updateTemplate({ senderAddress: e.target.value.split('\n') })}
                              className="w-full border border-gray-200 p-3 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500 h-32 resize-none"
                            />
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="space-y-6">
                      <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm space-y-4">
                        <h4 className="font-bold text-gray-900 flex items-center gap-2 border-b pb-3">
                          <FileText size={18} className="text-indigo-600" /> Introduction Content
                        </h4>
                        <div>
                          <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">Introduction Text (PDF Section 1)</label>
                          <textarea 
                            value={template.introduction} 
                            onChange={(e) => updateTemplate({ introduction: e.target.value })}
                            className="w-full border border-gray-200 p-4 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500 h-64 resize-none text-sm leading-relaxed"
                            placeholder="Write the introduction for this template..."
                          />
                        </div>
                      </div>

                      <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm space-y-4">
                        <h4 className="font-bold text-gray-900 flex items-center gap-2 border-b pb-3">
                          <Layers size={18} className="text-indigo-600" /> Custom Sections
                        </h4>
                        <div className="space-y-6">
                          {template.sections.map((section, sIdx) => (
                            <div key={section.id} className="p-4 bg-gray-50 rounded-xl border border-gray-200 space-y-4 relative group">
                              <button 
                                onClick={() => {
                                  const newSections = template.sections.filter((_, i) => i !== sIdx);
                                  updateTemplate({ sections: newSections });
                                }}
                                className="absolute top-2 right-2 p-2 text-red-400 hover:text-red-600 opacity-0 group-hover:opacity-100 transition-opacity"
                              >
                                <Trash2 size={16} />
                              </button>
                              <div>
                                <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Section Title</label>
                                <input 
                                  type="text" 
                                  value={section.title} 
                                  onChange={(e) => {
                                    const newSections = [...template.sections];
                                    newSections[sIdx].title = e.target.value;
                                    updateTemplate({ sections: newSections });
                                  }}
                                  className="w-full border border-gray-200 p-2 rounded-lg outline-none focus:ring-2 focus:ring-indigo-500 font-bold text-sm"
                                />
                              </div>
                              <div>
                                <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Section Content</label>
                                <textarea 
                                  value={section.content} 
                                  onChange={(e) => {
                                    const newSections = [...template.sections];
                                    newSections[sIdx].content = e.target.value;
                                    updateTemplate({ sections: newSections });
                                  }}
                                  className="w-full border border-gray-200 p-2 rounded-lg outline-none focus:ring-2 focus:ring-indigo-500 h-32 resize-none text-xs"
                                />
                              </div>
                            </div>
                          ))}
                          <button 
                            onClick={() => {
                              const newSection = { id: `sec-${Date.now()}`, title: 'New Section', content: '' };
                              updateTemplate({ sections: [...template.sections, newSection] });
                            }}
                            className="w-full py-3 border-2 border-dashed border-gray-200 rounded-xl text-gray-400 font-bold hover:border-indigo-300 hover:text-indigo-500 transition-all flex items-center justify-center gap-2"
                          >
                            <PlusCircle size={18} /> Add Custom Section
                          </button>
                        </div>
                      </div>

                      <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm space-y-4">
                        <h4 className="font-bold text-gray-900 flex items-center gap-2 border-b pb-3">
                          <FileText size={18} className="text-indigo-600" /> Terms & Conditions
                        </h4>
                        <div className="space-y-4">
                          {template.termsAndConditions.map((term, idx) => (
                            <div key={idx} className="flex gap-2">
                              <textarea 
                                value={term} 
                                onChange={(e) => {
                                  const newTerms = [...template.termsAndConditions];
                                  newTerms[idx] = e.target.value;
                                  updateTemplate({ termsAndConditions: newTerms });
                                }}
                                className="flex-1 border border-gray-200 p-3 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500 h-20 resize-none text-sm"
                              />
                              <button 
                                onClick={() => {
                                  const newTerms = template.termsAndConditions.filter((_, i) => i !== idx);
                                  updateTemplate({ termsAndConditions: newTerms });
                                }}
                                className="p-2 text-red-400 hover:text-red-600 self-start"
                              >
                                <X size={18} />
                              </button>
                            </div>
                          ))}
                          <button 
                            onClick={() => {
                              updateTemplate({
                                termsAndConditions: [...template.termsAndConditions, 'New term...']
                              });
                            }}
                            className="w-full py-3 border-2 border-dashed border-gray-200 rounded-xl text-gray-400 font-bold hover:border-indigo-300 hover:text-indigo-500 transition-all flex items-center justify-center gap-2"
                          >
                            <PlusCircle size={18} /> Add Term
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })()}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default AdminPanel;
