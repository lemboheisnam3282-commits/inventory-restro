// ── Types ────────────────────────────────────────────────────────────────────

export type Role =
  | 'owner'
  | 'operations_manager'
  | 'inventory_manager'
  | 'warehouse_storekeeper'
  | 'branch_manager'
  | 'kitchen_supervisor'
  | 'night_auditor'
  | 'procurement_manager'
  | 'finance'
  | 'branch_receiver';

export interface User {
  id: string;
  name: string;
  role: Role;
  branch?: string; // undefined = main warehouse / all access
  avatar: string;
}

export type StockStatus = 'ok' | 'low' | 'critical' | 'overstock';

export interface StockItem {
  id: string;
  name: string;
  category: string;
  unit: string;
  batch: string;
  expiry: string;
  quantity: number;
  minQty: number;
  maxQty: number;
  cost: number;
  location: string; // warehouse or branch
  status: StockStatus;
  lastUpdated: string;
}

export interface Branch {
  id: string;
  name: string;
  location: string;
  manager: string;
  type: 'main' | 'branch';
}

export interface Transfer {
  id: string;
  from: string;
  to: string;
  items: { itemId: string; name: string; qty: number; unit: string }[];
  status: 'pending' | 'approved' | 'in_transit' | 'delivered' | 'rejected';
  requestedBy: string;
  approvedBy?: string;
  date: string;
  notes?: string;
  type: 'warehouse_to_branch' | 'branch_to_branch' | 'branch_request';
}

export interface AuditEntry {
  id: string;
  itemId: string;
  itemName: string;
  systemQty: number;
  physicalQty: number;
  variance: number;
  branch: string;
  auditedBy: string;
  date: string;
  notes?: string;
}

export interface WastageEntry {
  id: string;
  itemId: string;
  itemName: string;
  qty: number;
  unit: string;
  reason: 'spoilage' | 'damage' | 'wastage' | 'adjustment' | 'expired';
  branch: string;
  recordedBy: string;
  date: string;
  notes?: string;
  cost: number;
}

export interface PurchaseSuggestion {
  itemId: string;
  itemName: string;
  category: string;
  currentQty: number;
  minQty: number;
  suggestedQty: number;
  unit: string;
  estimatedCost: number;
  urgency: 'urgent' | 'normal' | 'planned';
  supplier: string;
}

export interface AuditLog {
  id: string;
  action: string;
  entity: string;
  entityId: string;
  user: string;
  role: string;
  branch: string;
  timestamp: string;
  details: string;
  ip?: string;
}

// ── Users ────────────────────────────────────────────────────────────────────

export const USERS: User[] = [
  { id: 'u1', name: 'Arjun Sharma', role: 'owner', avatar: 'AS' },
  { id: 'u2', name: 'Priya Nair', role: 'operations_manager', avatar: 'PN' },
  { id: 'u3', name: 'Rahul Singh', role: 'inventory_manager', avatar: 'RS' },
  { id: 'u4', name: 'Deepak Kumar', role: 'warehouse_storekeeper', avatar: 'DK' },
  { id: 'u5', name: 'Meera Devi', role: 'branch_manager', branch: 'Branch 1', avatar: 'MD' },
  { id: 'u6', name: 'Ravi Thakur', role: 'kitchen_supervisor', branch: 'Branch 2', avatar: 'RT' },
  { id: 'u7', name: 'Anjali Bose', role: 'night_auditor', avatar: 'AB' },
  { id: 'u8', name: 'Suresh Patel', role: 'procurement_manager', avatar: 'SP' },
  { id: 'u9', name: 'Kavya Menon', role: 'finance', avatar: 'KM' },
  { id: 'u10', name: 'Vikram Das', role: 'branch_receiver', branch: 'Branch 3', avatar: 'VD' },
];

export const ROLE_LABELS: Record<Role, string> = {
  owner: 'Owner / Director',
  operations_manager: 'Operations Manager',
  inventory_manager: 'Inventory Manager',
  warehouse_storekeeper: 'Warehouse Storekeeper',
  branch_manager: 'Branch Manager',
  kitchen_supervisor: 'Kitchen Supervisor',
  night_auditor: 'Night Auditor',
  procurement_manager: 'Procurement Manager',
  finance: 'Finance Team',
  branch_receiver: 'Branch Receiver',
};

// ── Branches ─────────────────────────────────────────────────────────────────

export const BRANCHES: Branch[] = [
  { id: 'warehouse', name: 'Main Warehouse', location: 'Central Hub, Imphal', manager: 'Deepak Kumar', type: 'main' },
  { id: 'b1', name: 'Branch 1 – City Centre', location: 'MG Avenue, Imphal', manager: 'Meera Devi', type: 'branch' },
  { id: 'b2', name: 'Branch 2 – Airport Road', location: 'Airport Rd, Imphal', manager: 'Ravi Thakur', type: 'branch' },
  { id: 'b3', name: 'Branch 3 – Keishampat', location: 'Keishampat, Imphal', manager: 'Vikram Das', type: 'branch' },
  { id: 'b4', name: 'Branch 4 – Porompat', location: 'Porompat, Imphal', manager: 'Anand Meitei', type: 'branch' },
];

// ── Stock Items ───────────────────────────────────────────────────────────────

export const CATEGORIES = ['Proteins', 'Vegetables', 'Dairy', 'Grains & Cereals', 'Spices', 'Beverages', 'Oils & Fats', 'Bakery', 'Seafood', 'Frozen'];

function makeItem(
  id: string, name: string, category: string, unit: string, qty: number,
  minQty: number, maxQty: number, cost: number, location: string,
  batch: string, expiry: string
): StockItem {
  let status: StockStatus = 'ok';
  if (qty <= minQty * 0.5) status = 'critical';
  else if (qty <= minQty) status = 'low';
  else if (qty >= maxQty * 0.95) status = 'overstock';
  return { id, name, category, unit, quantity: qty, minQty, maxQty, cost, location, batch, expiry, status, lastUpdated: '2026-06-03 08:30' };
}

export const STOCK_ITEMS: StockItem[] = [
  // Proteins
  makeItem('i01','Chicken Breast','Proteins','kg',45,20,100,320,'warehouse','BCH-2406','2026-06-10'),
  makeItem('i02','Mutton Leg','Proteins','kg',8,15,60,680,'warehouse','BMT-2406','2026-06-08'),
  makeItem('i03','Pork Belly','Proteins','kg',28,10,50,450,'warehouse','BPK-2406','2026-06-09'),
  makeItem('i04','Eggs','Proteins','dozen',120,50,200,85,'warehouse','BEG-2406','2026-06-15'),
  makeItem('i05','Paneer','Dairy','kg',30,10,80,180,'warehouse','BPN-2406','2026-06-07'),
  // Vegetables
  makeItem('i06','Tomatoes','Vegetables','kg',3,20,100,35,'warehouse','BTV-2406','2026-06-05'),
  makeItem('i07','Onions','Vegetables','kg',85,30,150,22,'warehouse','BON-2406','2026-06-20'),
  makeItem('i08','Potatoes','Vegetables','kg',120,40,200,18,'warehouse','BPT-2406','2026-06-25'),
  makeItem('i09','Capsicum','Vegetables','kg',5,10,50,55,'warehouse','BCP-2406','2026-06-06'),
  makeItem('i10','Spinach','Vegetables','kg',2,8,40,45,'warehouse','BSP-2406','2026-06-04'),
  // Dairy
  makeItem('i11','Fresh Milk','Dairy','litre',40,20,150,60,'warehouse','BMK-2406','2026-06-05'),
  makeItem('i12','Butter','Dairy','kg',15,5,40,280,'warehouse','BBT-2406','2026-06-30'),
  makeItem('i13','Cheese','Dairy','kg',12,5,35,420,'warehouse','BCZ-2406','2026-06-20'),
  // Grains
  makeItem('i14','Basmati Rice','Grains & Cereals','kg',300,100,500,95,'warehouse','BRC-2406','2026-12-01'),
  makeItem('i15','Wheat Flour','Grains & Cereals','kg',180,80,400,42,'warehouse','BWF-2406','2026-09-01'),
  makeItem('i16','Maida','Grains & Cereals','kg',95,50,250,40,'warehouse','BMD-2406','2026-09-01'),
  // Spices
  makeItem('i17','Turmeric','Spices','kg',8,3,30,220,'warehouse','BTM-2406','2027-01-01'),
  makeItem('i18','Red Chilli','Spices','kg',12,5,40,180,'warehouse','BRC-2406','2027-01-01'),
  makeItem('i19','Cumin Seeds','Spices','kg',4,3,20,310,'warehouse','BCM-2406','2027-01-01'),
  // Oils
  makeItem('i20','Refined Oil','Oils & Fats','litre',60,30,200,130,'warehouse','BRO-2406','2027-06-01'),
  makeItem('i21','Ghee','Oils & Fats','kg',18,8,60,580,'warehouse','BGH-2406','2027-03-01'),
  // Beverages
  makeItem('i22','Mango Juice','Beverages','litre',24,20,100,65,'b1','BMJ-2406','2026-08-01'),
  makeItem('i23','Mineral Water','Beverages','case',14,20,80,120,'b1','BMW-2406','2027-06-01'),
  makeItem('i24','Soft Drinks','Beverages','case',30,15,60,180,'b2','BSD-2406','2027-06-01'),
  // Branch stocks
  makeItem('i25','Chicken Breast','Proteins','kg',12,10,50,320,'b1','BCH-B1-2406','2026-06-08'),
  makeItem('i26','Onions','Vegetables','kg',22,15,80,22,'b1','BON-B1-2406','2026-06-20'),
  makeItem('i27','Basmati Rice','Grains & Cereals','kg',45,30,150,95,'b1','BRC-B1-2406','2026-12-01'),
  makeItem('i28','Tomatoes','Vegetables','kg',4,10,60,35,'b2','BTV-B2-2406','2026-06-05'),
  makeItem('i29','Chicken Breast','Proteins','kg',3,10,50,320,'b2','BCH-B2-2406','2026-06-08'),
  makeItem('i30','Mutton Leg','Proteins','kg',2,5,30,680,'b3','BMT-B3-2406','2026-06-08'),
];

// ── Transfers ─────────────────────────────────────────────────────────────────

export const TRANSFERS: Transfer[] = [
  {
    id: 'TRF-001', from: 'Main Warehouse', to: 'Branch 1 – City Centre',
    items: [
      { itemId:'i01', name:'Chicken Breast', qty:20, unit:'kg'},
      { itemId:'i07', name:'Onions', qty:30, unit:'kg'},
    ],
    status:'delivered', requestedBy:'Meera Devi', approvedBy:'Priya Nair',
    date:'2026-06-02 10:30', type:'warehouse_to_branch', notes:'Weekly replenishment',
  },
  {
    id: 'TRF-002', from: 'Main Warehouse', to: 'Branch 2 – Airport Road',
    items: [{ itemId:'i14', name:'Basmati Rice', qty:50, unit:'kg' }],
    status:'in_transit', requestedBy:'Ravi Thakur', approvedBy:'Rahul Singh',
    date:'2026-06-03 08:00', type:'warehouse_to_branch',
  },
  {
    id: 'TRF-003', from: 'Branch 1 – City Centre', to: 'Branch 2 – Airport Road',
    items: [{ itemId:'i25', name:'Chicken Breast', qty:5, unit:'kg' }],
    status:'pending', requestedBy:'Ravi Thakur',
    date:'2026-06-03 09:45', type:'branch_to_branch', notes:'Emergency stock sharing',
  },
  {
    id: 'TRF-004', from: 'Branch 3 – Keishampat', to: 'Main Warehouse',
    items: [{ itemId:'i30', name:'Mutton Leg', qty:2, unit:'kg' }],
    status:'pending', requestedBy:'Vikram Das',
    date:'2026-06-03 11:00', type:'branch_request', notes:'Near expiry – return to warehouse',
  },
  {
    id: 'TRF-005', from: 'Main Warehouse', to: 'Branch 3 – Keishampat',
    items: [
      { itemId:'i17', name:'Turmeric', qty:2, unit:'kg' },
      { itemId:'i18', name:'Red Chilli', qty:3, unit:'kg' },
    ],
    status:'approved', requestedBy:'Vikram Das', approvedBy:'Priya Nair',
    date:'2026-06-03 07:30', type:'warehouse_to_branch',
  },
  {
    id: 'TRF-006', from: 'Main Warehouse', to: 'Branch 4 – Porompat',
    items: [{ itemId:'i20', name:'Refined Oil', qty:20, unit:'litre' }],
    status:'rejected', requestedBy:'Anand Meitei',
    date:'2026-06-02 16:00', type:'warehouse_to_branch', notes:'Exceeds branch monthly allocation',
  },
];

// ── Night Audit ───────────────────────────────────────────────────────────────

export const AUDIT_ENTRIES: AuditEntry[] = [
  { id:'AUD-001', itemId:'i25', itemName:'Chicken Breast', systemQty:12, physicalQty:11, variance:-1, branch:'Branch 1 – City Centre', auditedBy:'Anjali Bose', date:'2026-06-02 23:30', notes:'Minor variance – acceptable' },
  { id:'AUD-002', itemId:'i26', itemName:'Onions', systemQty:22, physicalQty:22, variance:0, branch:'Branch 1 – City Centre', auditedBy:'Anjali Bose', date:'2026-06-02 23:35' },
  { id:'AUD-003', itemId:'i27', itemName:'Basmati Rice', systemQty:45, physicalQty:43, variance:-2, branch:'Branch 1 – City Centre', auditedBy:'Anjali Bose', date:'2026-06-02 23:40', notes:'Possible measurement error' },
  { id:'AUD-004', itemId:'i28', itemName:'Tomatoes', systemQty:6, physicalQty:4, variance:-2, branch:'Branch 2 – Airport Road', auditedBy:'Anjali Bose', date:'2026-06-02 23:50', notes:'2kg spoiled – logged in wastage' },
  { id:'AUD-005', itemId:'i29', itemName:'Chicken Breast', systemQty:5, physicalQty:3, variance:-2, branch:'Branch 2 – Airport Road', auditedBy:'Anjali Bose', date:'2026-06-02 23:55', notes:'Unexplained – flag for investigation' },
];

// ── Wastage ───────────────────────────────────────────────────────────────────

export const WASTAGE_ENTRIES: WastageEntry[] = [
  { id:'WST-001', itemId:'i06', itemName:'Tomatoes', qty:2, unit:'kg', reason:'spoilage', branch:'Branch 2 – Airport Road', recordedBy:'Ravi Thakur', date:'2026-06-02 22:00', cost:70, notes:'Over-ripe, unusable' },
  { id:'WST-002', itemId:'i10', itemName:'Spinach', qty:1, unit:'kg', reason:'spoilage', branch:'warehouse', recordedBy:'Deepak Kumar', date:'2026-06-02 18:00', cost:45 },
  { id:'WST-003', itemId:'i11', itemName:'Fresh Milk', qty:5, unit:'litre', reason:'expired', branch:'Branch 1 – City Centre', recordedBy:'Meera Devi', date:'2026-06-03 06:00', cost:300 },
  { id:'WST-004', itemId:'i14', itemName:'Basmati Rice', qty:3, unit:'kg', reason:'damage', branch:'warehouse', recordedBy:'Deepak Kumar', date:'2026-06-01 14:00', cost:285, notes:'Packaging damaged, infested' },
  { id:'WST-005', itemId:'i21', itemName:'Ghee', qty:0.5, unit:'kg', reason:'wastage', branch:'Branch 3 – Keishampat', recordedBy:'Vikram Das', date:'2026-06-03 08:00', cost:290 },
];

// ── Purchase Suggestions ──────────────────────────────────────────────────────

export const PURCHASE_SUGGESTIONS: PurchaseSuggestion[] = [
  { itemId:'i02', itemName:'Mutton Leg', category:'Proteins', currentQty:8, minQty:15, suggestedQty:50, unit:'kg', estimatedCost:34000, urgency:'urgent', supplier:'Rajan Meats' },
  { itemId:'i06', itemName:'Tomatoes', category:'Vegetables', currentQty:3, minQty:20, suggestedQty:80, unit:'kg', estimatedCost:2800, urgency:'urgent', supplier:'Fresh Farm Co.' },
  { itemId:'i09', itemName:'Capsicum', category:'Vegetables', currentQty:5, minQty:10, suggestedQty:40, unit:'kg', estimatedCost:2200, urgency:'urgent', supplier:'Fresh Farm Co.' },
  { itemId:'i10', itemName:'Spinach', category:'Vegetables', currentQty:2, minQty:8, suggestedQty:30, unit:'kg', estimatedCost:1350, urgency:'urgent', supplier:'Fresh Farm Co.' },
  { itemId:'i11', itemName:'Fresh Milk', category:'Dairy', currentQty:40, minQty:20, suggestedQty:100, unit:'litre', estimatedCost:6000, urgency:'normal', supplier:'Dairy Fresh' },
  { itemId:'i19', itemName:'Cumin Seeds', category:'Spices', currentQty:4, minQty:3, suggestedQty:20, unit:'kg', estimatedCost:6200, urgency:'normal', supplier:'Spice Mart' },
  { itemId:'i23', itemName:'Mineral Water', category:'Beverages', currentQty:14, minQty:20, suggestedQty:60, unit:'case', estimatedCost:7200, urgency:'normal', supplier:'AquaFresh' },
  { itemId:'i22', itemName:'Mango Juice', category:'Beverages', currentQty:24, minQty:20, suggestedQty:80, unit:'litre', estimatedCost:5200, urgency:'planned', supplier:'Juice World' },
];

// ── Audit Trail ───────────────────────────────────────────────────────────────

export const AUDIT_LOGS: AuditLog[] = [
  { id:'LOG-001', action:'STOCK_RECEIVED', entity:'StockItem', entityId:'i01', user:'Deepak Kumar', role:'Warehouse Storekeeper', branch:'Main Warehouse', timestamp:'2026-06-03 07:00', details:'Received 50kg Chicken Breast from Rajan Meats – PO#PO-2406-018' },
  { id:'LOG-002', action:'TRANSFER_APPROVED', entity:'Transfer', entityId:'TRF-002', user:'Rahul Singh', role:'Inventory Manager', branch:'Main Warehouse', timestamp:'2026-06-03 08:00', details:'Approved transfer TRF-002: 50kg Basmati Rice → Branch 2' },
  { id:'LOG-003', action:'TRANSFER_REQUESTED', entity:'Transfer', entityId:'TRF-003', user:'Ravi Thakur', role:'Kitchen Supervisor', branch:'Branch 2 – Airport Road', timestamp:'2026-06-03 09:45', details:'Branch transfer request: 5kg Chicken Breast from Branch 1 → Branch 2' },
  { id:'LOG-004', action:'WASTAGE_LOGGED', entity:'WastageEntry', entityId:'WST-001', user:'Ravi Thakur', role:'Kitchen Supervisor', branch:'Branch 2 – Airport Road', timestamp:'2026-06-02 22:00', details:'Logged wastage: 2kg Tomatoes – spoilage' },
  { id:'LOG-005', action:'NIGHT_AUDIT_COMPLETED', entity:'AuditEntry', entityId:'AUD-001', user:'Anjali Bose', role:'Night Auditor', branch:'Branch 1 – City Centre', timestamp:'2026-06-02 23:30', details:'Night audit completed: 5 items audited, 3 variances found' },
  { id:'LOG-006', action:'TRANSFER_REJECTED', entity:'Transfer', entityId:'TRF-006', user:'Priya Nair', role:'Operations Manager', branch:'Branch 4 – Porompat', timestamp:'2026-06-02 16:30', details:'Rejected transfer TRF-006: Exceeds branch monthly oil allocation' },
  { id:'LOG-007', action:'OPENING_CHECK_DONE', entity:'OpeningCheck', entityId:'OC-2406-03', user:'Meera Devi', role:'Branch Manager', branch:'Branch 1 – City Centre', timestamp:'2026-06-03 09:00', details:'Opening stock check completed: All items verified, 2 low stock alerts' },
  { id:'LOG-008', action:'PURCHASE_ORDER_CREATED', entity:'PurchaseOrder', entityId:'PO-2406-019', user:'Suresh Patel', role:'Procurement Manager', branch:'Main Warehouse', timestamp:'2026-06-03 10:00', details:'PO created for mutton & vegetables – ₹37,000 – pending finance approval' },
  { id:'LOG-009', action:'STOCK_ADJUSTMENT', entity:'StockItem', entityId:'i14', user:'Deepak Kumar', role:'Warehouse Storekeeper', branch:'Main Warehouse', timestamp:'2026-06-01 14:00', details:'Adjusted Basmati Rice: -3kg (damaged packaging)' },
  { id:'LOG-010', action:'LOGIN', entity:'User', entityId:'u7', user:'Anjali Bose', role:'Night Auditor', branch:'Main Warehouse', timestamp:'2026-06-02 22:45', details:'User login from 192.168.1.42', ip:'192.168.1.42' },
];

// ── Role-based screen access ──────────────────────────────────────────────────

export type Screen =
  | 'dashboard'
  | 'warehouse'
  | 'branch_stock'
  | 'transfer'
  | 'request'
  | 'night_audit'
  | 'opening_check'
  | 'low_stock'
  | 'purchase'
  | 'reports'
  | 'wastage';

export const ROLE_SCREENS: Record<Role, Screen[]> = {
  owner: ['dashboard','warehouse','branch_stock','transfer','request','night_audit','opening_check','low_stock','purchase','reports','wastage'],
  operations_manager: ['dashboard','warehouse','branch_stock','transfer','request','night_audit','opening_check','low_stock','purchase','reports','wastage'],
  inventory_manager: ['dashboard','warehouse','branch_stock','transfer','request','low_stock','purchase','reports','wastage'],
  warehouse_storekeeper: ['dashboard','warehouse','transfer','request','low_stock'],
  branch_manager: ['dashboard','branch_stock','transfer','request','opening_check','low_stock','wastage'],
  kitchen_supervisor: ['dashboard','branch_stock','opening_check','low_stock','wastage'],
  night_auditor: ['dashboard','night_audit','branch_stock','reports'],
  procurement_manager: ['dashboard','low_stock','purchase','reports','warehouse'],
  finance: ['dashboard','reports','purchase'],
  branch_receiver: ['dashboard','branch_stock','transfer','request'],
};
