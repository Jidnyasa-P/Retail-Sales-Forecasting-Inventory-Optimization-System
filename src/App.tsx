import React, { useState, useEffect, useMemo } from 'react';
import { 
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend, AreaChart, Area, ReferenceLine, BarChart, Bar
} from 'recharts';
import { 
  AlertTriangle, ArrowUpRight, BarChart3, Box, Calculator, CheckCircle2, ChevronRight, 
  Database, FileText, LayoutDashboard, RefreshCcw, Settings, ShoppingCart, TrendingUp,
  Download, Filter, Plus, Search, Trash2, Package, Clock, Activity, Target
} from 'lucide-react';
import { PRODUCTS, generateSyntheticData } from './lib/data-generator';
import { RetailDataPoint, ProductMetadata, InventoryMetrics, ForecastResult, AppView, SimulatedOrder } from './lib/types';
import { AnalyticsEngine } from './lib/analytics-engine';
import { getAIAnalysis } from './lib/gemini';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from '@/components/ui/dialog';
import { cn } from '@/lib/utils';
import { Toaster, toast } from 'sonner';

export default function App() {
  const [view, setView] = useState<AppView>('Dashboard');
  const [selectedSku, setSelectedSku] = useState<string>(PRODUCTS[0].id);
  const [history, setHistory] = useState<RetailDataPoint[]>([]);
  const [forecast, setForecast] = useState<ForecastResult[]>([]);
  const [metrics, setMetrics] = useState<InventoryMetrics | null>(null);
  const [aiAnalysis, setAiAnalysis] = useState<string>('');
  const [loadingAi, setLoadingAi] = useState(false);
  const [orders, setOrders] = useState<SimulatedOrder[]>([]);
  
  // Configuration State
  const [config, setConfig] = useState<ProductMetadata>(PRODUCTS[0]);

  const product = useMemo(() => PRODUCTS.find(p => p.id === selectedSku)!, [selectedSku]);

  useEffect(() => {
    // Sync config with selected product
    setConfig(product);
    
    // Generate data on SKU change
    const data = generateSyntheticData(selectedSku, 90);
    setHistory(data);
    
    // Calculate Forecasts
    const fSma = AnalyticsEngine.getSMAForecast(data, 14);
    const fCroston = AnalyticsEngine.getCrostonForecast(data, 14);
    setForecast([...fSma, ...fCroston]);
    
    // Calculate Inventory Metrics
    const m = AnalyticsEngine.calculateInventoryMetrics(data, product);
    setMetrics(m);
    
    // Reset AI analysis
    setAiAnalysis('');
  }, [selectedSku, product]);

  const handleRunAI = async () => {
    setLoadingAi(true);
    toast.info('Consulting Gemini AI for demand analysis...');
    const analysis = await getAIAnalysis(history, product);
    setAiAnalysis(analysis);
    setLoadingAi(false);
    toast.success('AI Insights generated!');
  };

  const handleCreateOrder = (qty: number) => {
    const newOrder: SimulatedOrder = {
      id: `ORD-${Math.floor(Math.random() * 10000)}`,
      sku: selectedSku,
      qty,
      date: new Date().toISOString().split('T')[0],
      status: 'Pending',
      expectedArrival: new Date(Date.now() + product.lead_time * 86400000).toISOString().split('T')[0]
    };
    setOrders([newOrder, ...orders]);
    toast.success(`Purchase Order ${newOrder.id} created successfully!`);
  };

  const chartData = useMemo(() => {
    const hist = history.slice(-30).map(d => ({
      name: d.date,
      actual: d.qty_sold,
      stock: d.stock_on_hand,
      type: 'Historical'
    }));
    
    const sma = forecast.filter(f => f.method === 'SMA').map(f => ({
      name: f.date,
      forecast_sma: f.predicted_qty,
      type: 'Forecast'
    }));

    const croston = forecast.filter(f => f.method === 'Croston').map(f => ({
      name: f.date,
      forecast_croston: f.predicted_qty,
      type: 'Forecast'
    }));
    
    // Merge
    return hist.concat(sma.map((s, i) => ({ ...s, forecast_croston: croston[i]?.forecast_croston })));
  }, [history, forecast]);

  return (
    <div className="flex h-screen bg-[#F8F9FA] text-[#1A1A1A] font-sans overflow-hidden">
      <Toaster position="top-right" />
      
      {/* Sidebar */}
      <aside className="w-64 bg-white border-r border-[#E5E7EB] flex flex-col shrink-0">
        <div className="p-6 border-b border-[#E5E7EB]">
          <div className="flex items-center gap-2 mb-2">
            <div className="bg-[#1A1A1A] p-1.5 rounded">
              <TrendingUp className="w-5 h-5 text-white" />
            </div>
            <h1 className="font-bold text-lg tracking-tight">RetailOptix</h1>
          </div>
          <p className="text-[10px] text-[#6B7280] font-bold uppercase tracking-widest opacity-70">Supply Chain Intel</p>
        </div>

        <nav className="flex-1 p-4 space-y-8">
          <div className="space-y-1">
            <label className="text-[10px] font-bold text-[#9CA3AF] uppercase px-3 mb-2 block tracking-widest">Context</label>
            <div className="px-3">
               <Select value={selectedSku} onValueChange={setSelectedSku}>
                <SelectTrigger className="w-full border-[#E5E7EB] h-10 text-xs font-semibold">
                  <SelectValue placeholder="Select SKU" />
                </SelectTrigger>
                <SelectContent>
                  {PRODUCTS.map(p => (
                    <SelectItem key={p.id} value={p.id} className="text-xs">{p.id} - {p.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-[10px] font-bold text-[#9CA3AF] uppercase px-3 mb-2 block tracking-widest">Modules</label>
            <NavItem icon={<LayoutDashboard size={18} />} label="Dashboard" active={view === 'Dashboard'} onClick={() => setView('Dashboard')} />
            <NavItem icon={<BarChart3 size={18} />} label="Forecasting" active={view === 'Forecasting'} onClick={() => setView('Forecasting')} />
            <NavItem icon={<Box size={18} />} label="Inventory" active={view === 'Inventory'} onClick={() => setView('Inventory')} />
            <NavItem icon={<ShoppingCart size={18} />} label="Orders" active={view === 'Orders'} onClick={() => setView('Orders')} />
          </div>

          <div className="space-y-1">
            <label className="text-[10px] font-bold text-[#9CA3AF] uppercase px-3 mb-2 block tracking-widest">System</label>
            <NavItem icon={<Database size={18} />} label="Source Data" active={view === 'SourceData'} onClick={() => setView('SourceData')} />
            <NavItem icon={<FileText size={18} />} label="Reports" active={view === 'Reports'} onClick={() => setView('Reports')} />
            <NavItem icon={<Settings size={18} />} label="Configuration" active={view === 'Configuration'} onClick={() => setView('Configuration')} />
          </div>
        </nav>

        <div className="p-4 border-t border-[#E5E7EB] bg-[#F9FAFB]">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-[#1A1A1A] flex items-center justify-center text-white text-[10px] font-bold ring-2 ring-offset-2 ring-[#E5E7EB]">JP</div>
            <div className="flex-1 overflow-hidden">
              <p className="text-[11px] font-bold truncate">Analytical Lead</p>
              <p className="text-[10px] text-[#6B7280] truncate opacity-80">Retail Supply Chain</p>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col overflow-hidden">
        {/* Universal Header */}
        <header className="h-16 bg-white border-b border-[#E5E7EB] flex items-center justify-between px-8 shrink-0">
          <div className="flex items-center gap-4">
            <Badge variant="outline" className="text-[10px] uppercase font-black text-[#1A1A1A] border-[#1A1A1A] bg-transparent rounded-sm px-2">
              {view}
            </Badge>
            <span className="text-[#E5E7EB] text-lg font-light">/</span>
            <div className="flex flex-col">
              <h2 className="text-sm font-bold tracking-tight">{product.name}</h2>
              <p className="text-[10px] text-[#6B7280] font-medium leading-none">{product.id} • {product.category}</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <CreateOrderDialog onCreate={handleCreateOrder} />
            <Button size="sm" variant="outline" className="h-9 gap-2 border-[#E5E7EB] font-bold text-[11px] uppercase tracking-wider" onClick={() => window.location.reload()}>
              <RefreshCcw size={14} /> Sync
            </Button>
            <Button size="sm" className="h-9 bg-[#1A1A1A] hover:bg-[#333] text-white font-bold text-[11px] px-6 rounded-sm uppercase tracking-wider shadow-sm transition-all active:scale-95">Deploy Model</Button>
          </div>
        </header>

        {/* View Content */}
        <ScrollArea className="flex-1">
          <div className="p-8 max-w-[1400px] mx-auto">
            {view === 'Dashboard' && <DashboardView metrics={metrics} product={product} chartData={chartData} history={history} aiAnalysis={aiAnalysis} loadingAi={loadingAi} onRunAI={handleRunAI} />}
            {view === 'Forecasting' && <ForecastingView metrics={metrics} product={product} chartData={chartData} forecast={forecast} />}
            {view === 'Inventory' && <InventoryView metrics={metrics} product={product} history={history} />}
            {view === 'Orders' && <OrdersView orders={orders} />}
            {view === 'SourceData' && <SourceDataView history={history} />}
            {view === 'Reports' && <ReportsView history={history} metrics={metrics} product={product} />}
            {view === 'Configuration' && <ConfigurationView config={product} onChange={(c) => setConfig(c)} />}
          </div>
        </ScrollArea>
      </main>
    </div>
  );
}

// --- Sub-Views ---

function DashboardView({ metrics, product, chartData, history, aiAnalysis, loadingAi, onRunAI }: any) {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard title="Total Stock" value={metrics?.currentStock} unit="Units" icon={<Box size={20} />} trend="+12% vs last week" />
        <MetricCard title="Reorder Point" value={metrics?.reorderPoint} unit="Limit" icon={<ArrowUpRight size={20} />} />
        <MetricCard title="Turnover Rate" value={metrics?.turnoverRate.toFixed(2)} unit="X" icon={<Activity size={20} />} trend="Global Benchmark: 6.5" />
        <MetricCard title="Days of Supply" value={metrics ? Math.floor(metrics.currentStock / metrics.avgDailyDemand) : 0} unit="Days" icon={<Clock size={20} />} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2 shadow-sm border-[#E5E7EB]">
          <CardHeader>
            <CardTitle className="text-xs font-black uppercase tracking-widest text-[#6B7280]">Demand Overview</CardTitle>
          </CardHeader>
          <CardContent className="h-[350px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="colorPrimary" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#1A1A1A" stopOpacity={0.1}/>
                    <stop offset="95%" stopColor="#1A1A1A" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F3F4F6" />
                <XAxis dataKey="name" tick={{fontSize: 10}} tickFormatter={v => v.split('-').slice(2).join('/')} axisLine={false} tickLine={false} />
                <YAxis tick={{fontSize: 10, fontWeight: 700}} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ borderRadius: '4px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)', fontSize: '11px', fontWeight: 'bold' }} />
                <Area type="stepBefore" dataKey="stock" name="Stock Level" stroke="#3B82F6" fill="#3B82F6" fillOpacity={0.05} strokeWidth={1} />
                <Area type="monotone" dataKey="actual" name="Actual Sales" stroke="#1A1A1A" fill="url(#colorPrimary)" strokeWidth={2.5} />
                <Area type="monotone" dataKey="forecast_sma" name="SMA Forecast" stroke="#10B981" fill="transparent" strokeWidth={2} strokeDasharray="5 5" />
                <ReferenceLine y={metrics?.reorderPoint} stroke="#F97316" label={{ position: 'right', value: 'ROP', fill: '#F97316', fontSize: 10, fontWeight: 'bold' }} />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="shadow-sm border-[#E5E7EB] flex flex-col">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="text-xs font-black uppercase tracking-widest text-[#6B7280]">Gemini Supply Audit</CardTitle>
              <Badge className="bg-blue-600 text-white border-none py-0.5 px-2 text-[9px] font-black uppercase">Expert AI</Badge>
            </div>
          </CardHeader>
          <CardContent className="flex-1 flex flex-col">
            {aiAnalysis ? (
              <ScrollArea className="flex-1 h-[280px]">
                <div className="text-[11px] leading-relaxed text-[#374151] prose prose-sm max-w-none" dangerouslySetInnerHTML={{ __html: aiAnalysis.replace(/\n/g, '<br/>') }} />
              </ScrollArea>
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center text-center p-6 bg-gray-50/50 rounded-lg border border-dashed border-[#E5E7EB]">
                 <TrendingUp className="w-10 h-10 text-blue-200 mb-4" />
                 <h4 className="text-[11px] font-black uppercase tracking-wider mb-2">Pattern Discovery Enabled</h4>
                 <p className="text-[10px] text-[#6B7280] mb-6 px-4">Leverage Generative AI to identify seasonality, promo lift, and hidden stockout triggers in your data.</p>
                 <Button onClick={onRunAI} disabled={loadingAi} className="w-full bg-[#1A1A1A] text-white font-bold uppercase text-[10px] h-9 tracking-widest">
                   {loadingAi ? 'Calculating...' : 'Execute AI Audit'}
                 </Button>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function ForecastingView({ chartData, forecast, metrics }: any) {
  return (
    <div className="space-y-6">
       <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
         <Card className="shadow-sm border-[#E5E7EB]">
           <CardHeader>
             <CardTitle className="text-xs font-black uppercase tracking-widest text-[#6B7280]">Model Comparison</CardTitle>
           </CardHeader>
           <CardContent className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData.slice(-20)}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="name" tick={{fontSize: 10}} />
                  <YAxis tick={{fontSize: 10}} />
                  <Tooltip />
                  <Legend verticalAlign="top" height={36} iconType="circle" />
                  <Line type="monotone" dataKey="actual" stroke="#1A1A1A" strokeWidth={3} dot={{r: 4, fill: '#1A1A1A'}} name="Actuals" />
                  <Line type="monotone" dataKey="forecast_sma" stroke="#10B981" strokeWidth={2} strokeDasharray="5 5" name="SMA (Moving Avg)" />
                  <Line type="monotone" dataKey="forecast_croston" stroke="#8B5CF6" strokeWidth={2} name="Croston (Intermittent)" />
                </LineChart>
              </ResponsiveContainer>
           </CardContent>
         </Card>

         <Card className="shadow-sm border-[#E5E7EB]">
           <CardHeader>
             <CardTitle className="text-xs font-black uppercase tracking-widest text-[#6B7280]">Future Projection Table</CardTitle>
           </CardHeader>
           <CardContent>
             <Table>
               <TableHeader>
                 <TableRow className="text-[10px] uppercase font-black">
                   <TableHead>Date</TableHead>
                   <TableHead>SMA Forecast</TableHead>
                   <TableHead>Croston Estimate</TableHead>
                   <TableHead>Risk Level</TableHead>
                 </TableRow>
               </TableHeader>
               <TableBody>
                 {forecast.filter((f:any) => f.method === 'SMA').slice(0, 10).map((f: any, i: number) => {
                    const c = forecast.filter((x:any) => x.method === 'Croston')[i];
                    return (
                      <TableRow key={i} className="text-[11px] font-medium border-[#F3F4F6]">
                        <TableCell className="font-mono">{f.date}</TableCell>
                        <TableCell className="font-bold">{f.predicted_qty} units</TableCell>
                        <TableCell className="font-bold text-purple-600">{c?.predicted_qty} units</TableCell>
                        <TableCell>
                          {f.predicted_qty > (metrics?.avgDailyDemand * 1.5) ? <Badge className="bg-orange-100 text-orange-700 text-[9px]">High Demand</Badge> : <Badge variant="secondary" className="text-[9px]">Normal</Badge>}
                        </TableCell>
                      </TableRow>
                    );
                 })}
               </TableBody>
             </Table>
           </CardContent>
         </Card>
       </div>
    </div>
  );
}

function InventoryView({ metrics, product, history }: any) {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <MetricCard title="Safety Stock" value={metrics?.safetyStock} unit="Buffer" icon={<AlertTriangle size={20} />} description="Stock kept to mitigate uncertainty" />
        <MetricCard title="Lead Time Demand" value={(metrics?.avgDailyDemand * product.lead_time).toFixed(0)} unit="Units" icon={<Clock size={20} />} description="Expected usage during replenishment" />
        <MetricCard title="Economic Order Qty" value={metrics?.eoq} unit="Optimal" icon={<Target size={20} />} description="Minimizes carrying & ordering costs" />
      </div>

      <Card className="shadow-sm border-[#E5E7EB]">
        <CardHeader>
          <CardTitle className="text-xs font-black uppercase tracking-widest text-[#6B7280]">Replenishment Simulation</CardTitle>
        </CardHeader>
        <CardContent className="h-[400px]">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={history.slice(-60)}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="date" tick={{fontSize: 10}} tickFormatter={v => v.split('-').slice(1).join('/')} />
              <YAxis tick={{fontSize: 10, fontWeight: 700}} />
              <Tooltip />
              <Area type="stepAfter" dataKey="stock_on_hand" stroke="#1A1A1A" fill="#1A1A1A" fillOpacity={0.05} strokeWidth={2} name="Inventory Level" />
              <ReferenceLine y={metrics?.reorderPoint} stroke="#F97316" strokeDasharray="3 3" label={{ position: 'right', value: 'Reorder Point', fill: '#F97316', fontSize: 10 }} />
              <ReferenceLine y={metrics?.safetyStock} stroke="#EF4444" strokeDasharray="3 3" label={{ position: 'right', value: 'Safety Stock', fill: '#EF4444', fontSize: 10 }} />
            </AreaChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </div>
  );
}

function OrdersView({ orders }: { orders: SimulatedOrder[] }) {
  return (
    <div className="space-y-6">
      <Card className="shadow-sm border-[#E5E7EB]">
        <CardHeader>
          <CardTitle className="text-xs font-black uppercase tracking-widest text-[#6B7280]">Recent Order Ledger</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow className="text-[10px] font-black uppercase border-[#E5E7EB]">
                <TableHead>Order ID</TableHead>
                <TableHead>SKU</TableHead>
                <TableHead>Qty</TableHead>
                <TableHead>Date Placed</TableHead>
                <TableHead>Expected Delivery</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {orders.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-10 text-[11px] text-[#6B7280] font-bold uppercase tracking-widest opacity-50">No Active Orders found</TableCell>
                </TableRow>
              ) : (
                orders.map((o) => (
                  <TableRow key={o.id} className="text-[11px] font-bold border-[#F3F4F6] hover:bg-gray-50">
                    <TableCell className="font-mono text-blue-600">{o.id}</TableCell>
                    <TableCell>{o.sku}</TableCell>
                    <TableCell>{o.qty} units</TableCell>
                    <TableCell>{o.date}</TableCell>
                    <TableCell className="text-[#6B7280]">{o.expectedArrival}</TableCell>
                    <TableCell>
                      <Badge className="bg-amber-100 text-amber-700 border-none uppercase text-[9px] px-2 py-0.5 font-black">{o.status}</Badge>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}

function SourceDataView({ history }: any) {
  return (
    <div className="space-y-6">
       <Card className="shadow-sm border-[#E5E7EB]">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-xs font-black uppercase tracking-widest text-[#6B7280]">Transactional Data Explorer</CardTitle>
          <Button variant="outline" size="sm" className="gap-2 text-[10px] uppercase font-bold border-[#E5E7EB]"><Download size={14} /> Export CSV</Button>
        </CardHeader>
        <CardContent>
           <Table>
            <TableHeader>
              <TableRow className="text-[10px] font-black uppercase">
                <TableHead>Date</TableHead>
                <TableHead>Units Sold</TableHead>
                <TableHead>On Promo</TableHead>
                <TableHead>Price Set</TableHead>
                <TableHead>Closing Stock</TableHead>
                <TableHead>Stockout</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {history.slice(-15).reverse().map((d: any, i: number) => (
                <TableRow key={i} className="text-[11px] border-[#F3F4F6] hover:bg-[#F9FAFB]">
                   <TableCell className="font-mono text-[#6B7280]">{d.date}</TableCell>
                   <TableCell className="font-bold">{d.qty_sold}</TableCell>
                   <TableCell>{d.on_promo ? <Badge className="bg-green-100 text-green-700 text-[9px] h-4">Yes</Badge> : 'No'}</TableCell>
                   <TableCell>${d.price.toFixed(2)}</TableCell>
                   <TableCell className="font-bold">{d.stock_on_hand}</TableCell>
                   <TableCell>{d.stockout_flag ? <Badge className="bg-red-100 text-red-700 text-[9px] h-4">YES</Badge> : 'No'}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
       </Card>
    </div>
  );
}

function ReportsView({ history, metrics, product }: any) {
  return (
    <div className="space-y-6 max-w-4xl">
      <Card className="shadow-sm border-[#E5E7EB]">
        <CardHeader>
          <CardTitle className="text-xs font-black uppercase tracking-widest text-[#6B7280]">Supply Chain Performance Report</CardTitle>
          <CardDescription className="text-xs">Period Audit: Last 90 Days</CardDescription>
        </CardHeader>
        <CardContent className="space-y-8">
           <div className="grid grid-cols-2 gap-8">
              <div className="space-y-2">
                 <p className="text-[10px] font-black uppercase text-[#6B7280] tracking-widest">Aggregated Demand</p>
                 <p className="text-2xl font-black">{history.reduce((s:any, d:any) => s + d.qty_sold, 0)} units</p>
              </div>
              <div className="space-y-2">
                 <p className="text-[10px] font-black uppercase text-[#6B7280] tracking-widest">Inventory Turndown</p>
                 <p className="text-2xl font-black">{metrics?.turnoverRate.toFixed(1)}x</p>
              </div>
           </div>

           <div className="space-y-4">
              <h4 className="text-[11px] font-black uppercase tracking-wider p-2 bg-gray-50 rounded border-l-2 border-black">Operational Status</h4>
              <p className="text-xs leading-relaxed text-[#374151]">
                Stock levels for <strong>{product.name}</strong> currently sit at <strong>{metrics?.currentStock} units</strong>. With an average daily demand of <strong>{metrics?.avgDailyDemand.toFixed(1)} units</strong>, current supply will be exhausted in <strong>{Math.floor(metrics?.currentStock / metrics?.avgDailyDemand)} days</strong>. The reorder point (ROP) of <strong>{metrics?.reorderPoint}</strong> suggests a {(metrics?.currentStock < metrics?.reorderPoint) ? <span className="text-red-600 font-bold underline px-1">URGENT</span> : <span className="text-green-600 font-bold px-1">STABLE</span>} replenishment status.
              </p>
           </div>

           <div className="flex gap-4">
              <Button variant="outline" className="flex-1 font-bold h-10 uppercase text-[10px] border-[#1A1A1A] text-[#1A1A1A] gap-2"><Download size={14} /> Download PDF Summary</Button>
              <Button variant="outline" className="flex-1 font-bold h-10 uppercase text-[10px] border-[#E5E7EB] gap-2"><Download size={14} /> Full Transactional Log</Button>
           </div>
        </CardContent>
      </Card>
    </div>
  );
}

function ConfigurationView({ config, onChange }: any) {
  return (
    <div className="space-y-6 max-w-3xl">
      <Card className="shadow-sm border-[#E5E7EB]">
        <CardHeader>
          <CardTitle className="text-xs font-black uppercase tracking-widest text-[#6B7280]">Replenishment Configuration</CardTitle>
          <CardDescription className="text-xs">Adjust supply chain parameters for analytical modeling</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
           <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-2">
                 <label className="text-[11px] font-black uppercase tracking-widest flex justify-between">Lead Time (Days) <span className="text-blue-600 font-mono">{config.lead_time}</span></label>
                 <input 
                   type="range" min="1" max="14" step="1" 
                   value={config.lead_time} 
                   onChange={(e) => onChange({...config, lead_time: parseInt(e.target.value)})}
                   className="w-full h-1.5 bg-[#E5E7EB] rounded-lg appearance-none cursor-pointer accent-[#1A1A1A]" 
                 />
                 <p className="text-[10px] text-[#6B7280]">Time from order placement to stock arrival.</p>
              </div>

              <div className="space-y-2">
                <label className="text-[11px] font-black uppercase tracking-widest flex justify-between">Target Service Level <span className="text-blue-600 font-mono">{(config.service_level * 100).toFixed(0)}%</span></label>
                <input 
                  type="range" min="0.80" max="0.99" step="0.01" 
                  value={config.service_level} 
                  onChange={(e) => onChange({...config, service_level: parseFloat(e.target.value)})}
                  className="w-full h-1.5 bg-[#E5E7EB] rounded-lg appearance-none cursor-pointer accent-[#1A1A1A]" 
                />
                <p className="text-[10px] text-[#6B7280]">The probability of not having a stockout (higher means more SS).</p>
              </div>

              <div className="space-y-2">
                 <label className="text-[11px] font-black uppercase tracking-widest flex justify-between">Ordering Cost ($) <span className="text-blue-600 font-mono">${config.ordering_cost}</span></label>
                 <input 
                   type="number" 
                   value={config.ordering_cost} 
                   onChange={(e) => onChange({...config, ordering_cost: parseInt(e.target.value)})}
                   className="w-full border border-[#E5E7EB] rounded h-8 px-2 text-xs font-bold font-mono" 
                 />
              </div>

              <div className="space-y-2">
                 <label className="text-[11px] font-black uppercase tracking-widest flex justify-between">Holding Cost Rate (%) <span className="text-blue-600 font-mono">{(config.holding_cost_rate * 100).toFixed(0)}%</span></label>
                 <input 
                   type="number" step="0.01"
                   value={config.holding_cost_rate} 
                   onChange={(e) => onChange({...config, holding_cost_rate: parseFloat(e.target.value)})}
                   className="w-full border border-[#E5E7EB] rounded h-8 px-2 text-xs font-bold font-mono" 
                 />
              </div>
           </div>

           <div className="pt-6 border-t border-[#F3F4F6] flex justify-end">
              <Button disabled className="bg-[#1A1A1A] text-white font-bold uppercase text-[10px] tracking-widest px-8">Save Master Config</Button>
           </div>
        </CardContent>
      </Card>
    </div>
  );
}

// --- Utilities ---

function NavItem({ icon, label, active = false, onClick }: { icon: React.ReactNode, label: string, active?: boolean, onClick: () => void }) {
  return (
    <div 
      onClick={onClick}
      className={cn(
        "flex items-center gap-3 px-3 py-2.5 rounded-sm cursor-pointer transition-all active:scale-[0.98]",
        active ? "bg-[#1A1A1A] text-white shadow-lg shadow-gray-200" : "text-[#6B7280] hover:bg-[#F9FAFB] hover:text-[#1A1A1A]"
      )}>
      <span className={cn(active ? "opacity-100" : "opacity-70")}>{icon}</span>
      <span className="text-[12px] font-bold tracking-tight uppercase">{label}</span>
      {active && <ChevronRight className="ml-auto opacity-50" size={14} />}
    </div>
  );
}

function MetricCard({ title, value, unit, description, icon, trend }: any) {
  return (
    <Card className="border-[#E5E7EB] shadow-sm hover:shadow-lg transition-all duration-300 group">
      <CardContent className="p-6">
        <div className="flex items-center justify-between mb-4">
           <div className="bg-[#1A1A1A] p-2.5 rounded-sm text-white group-hover:scale-110 transition-transform">{icon}</div>
           {trend && <span className="text-[9px] font-black uppercase bg-gray-100 px-2 py-0.5 rounded-full text-[#6B7280]">{trend}</span>}
        </div>
        <div className="flex items-baseline gap-1.5">
          <span className="text-2xl font-black tracking-tighter tabular-nums">{value}</span>
          <span className="text-[10px] font-bold text-[#9CA3AF] uppercase tracking-widest">{unit}</span>
        </div>
        <p className="text-[11px] font-black uppercase tracking-widest mt-1 text-[#1A1A1A]">{title}</p>
        <p className="text-[10px] text-[#6B7280] mt-0.5 font-medium opacity-80">{description}</p>
      </CardContent>
    </Card>
  );
}

function CreateOrderDialog({ onCreate }: { onCreate: (qty: number) => void }) {
  const [qty, setQty] = useState(100);
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button size="sm" variant="outline" className="h-9 gap-2 border-blue-200 text-blue-700 bg-blue-50/50 font-bold text-[10px] uppercase tracking-widest">
          <Plus size={14} /> New Order
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="text-sm font-black uppercase tracking-widest">Generate Purchase Order</DialogTitle>
          <DialogDescription className="text-xs">Place an order for replenishment based on current ROP recommendations.</DialogDescription>
        </DialogHeader>
        <div className="py-6 space-y-4">
           <div className="space-y-1">
              <label className="text-[11px] font-black uppercase tracking-widest">Order Quantity (Units)</label>
              <input 
                type="number" 
                value={qty} 
                onChange={(e) => setQty(parseInt(e.target.value))}
                className="w-full border border-[#E5E7EB] rounded-sm h-10 px-3 font-bold font-mono text-sm" 
              />
           </div>
           <div className="bg-gray-50 p-4 rounded-sm border border-[#E5E7EB]">
              <p className="text-[10px] font-bold text-[#6B7280] uppercase tracking-widest mb-1">Financial Impact</p>
              <p className="text-sm font-black">$ {(qty * 2.5).toFixed(2)} (Estimated total cost + freight)</p>
           </div>
        </div>
        <DialogFooter>
          <DialogTrigger asChild>
            <Button onClick={() => onCreate(qty)} className="w-full bg-[#1A1A1A] text-white font-black uppercase text-[11px] tracking-widest h-10">Confirm Purchase Order</Button>
          </DialogTrigger>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
