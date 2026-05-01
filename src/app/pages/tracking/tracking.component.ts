import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NavbarComponent } from '../../components/navbar/navbar.component';
import Swal from 'sweetalert2';

interface TrackingItem {
  id: string;
  clientName: string;
  requestType: string;
  status: 'initiated' | 'in_progress' | 'awaiting_docs' | 'completed' | 'blocked';
  assignedTo: string;
  priority: 'low' | 'medium' | 'high' | 'critical';
  dueDate: string;
  progress: number;
  lastUpdate: string;
}

@Component({
  selector: 'app-tracking',
  standalone: true,
  imports: [CommonModule, NavbarComponent],
  templateUrl: './tracking.component.html',
  styleUrls: ['./tracking.component.scss']
})
export class TrackingComponent implements OnInit {
  items: TrackingItem[] = [];
  filteredItems: TrackingItem[] = [];
  viewMode: 'list' | 'kanban' = 'list';
  filterPriority = 'all';

  ngOnInit(): void {
    this.items = [
      { id: 't1', clientName: 'Acme Corporation',  requestType: 'Risk Assessment',    status: 'in_progress',   assignedTo: 'John Doe',     priority: 'high',     dueDate: '2026-05-15', progress: 65,  lastUpdate: '2 hours ago' },
      { id: 't2', clientName: 'Globex Industries',  requestType: 'Credit Review',      status: 'awaiting_docs', assignedTo: 'Jane Smith',    priority: 'critical', dueDate: '2026-05-08', progress: 40,  lastUpdate: '1 day ago'   },
      { id: 't3', clientName: 'Initech Solutions',  requestType: 'Compliance Audit',   status: 'initiated',     assignedTo: 'Bob Johnson',   priority: 'medium',   dueDate: '2026-06-01', progress: 10,  lastUpdate: '3 days ago'  },
      { id: 't4', clientName: 'Soylent Corp',       requestType: 'KYC Verification',   status: 'completed',     assignedTo: 'Alice Brown',   priority: 'low',      dueDate: '2026-04-30', progress: 100, lastUpdate: '5 days ago'  },
      { id: 't5', clientName: 'Umbrella Corp',      requestType: 'Fraud Investigation',status: 'blocked',       assignedTo: 'Charlie White', priority: 'critical', dueDate: '2026-05-10', progress: 30,  lastUpdate: '6 hours ago' },
      { id: 't6', clientName: 'Wayne Enterprises',  requestType: 'Portfolio Review',   status: 'in_progress',   assignedTo: 'Diana Prince',  priority: 'high',     dueDate: '2026-05-20', progress: 55,  lastUpdate: '1 hour ago'  }
    ];
    this.filteredItems = [...this.items];
  }

  setView(v: 'list' | 'kanban'): void { this.viewMode = v; }

  filterBy(p: string): void {
    this.filterPriority = p;
    this.filteredItems = p === 'all' ? [...this.items] : this.items.filter(i => i.priority === p);
  }

  getStatusGroups(): Record<string, TrackingItem[]> {
    const groups: Record<string, TrackingItem[]> = {
      initiated: [], in_progress: [], awaiting_docs: [], completed: [], blocked: []
    };
    this.filteredItems.forEach(i => { if (groups[i.status]) groups[i.status].push(i); });
    return groups;
  }

  updateItem(item: TrackingItem): void {
    Swal.fire({
      title: 'Update Progress',
      input: 'range',
      inputAttributes: { min: '0', max: '100', step: '5' },
      inputValue: item.progress,
      showCancelButton: true,
      confirmButtonColor: '#1a3a5c',
      confirmButtonText: 'Update'
    }).then(r => {
      if (r.isConfirmed) {
        item.progress = Number(r.value);
        item.lastUpdate = 'just now';
        if (item.progress === 100) item.status = 'completed';
        Swal.fire({ icon: 'success', title: 'Updated!', timer: 1000, showConfirmButton: false });
      }
    });
  }
}
