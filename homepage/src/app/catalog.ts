import { GoodTranslatePipe, GoodLocaleService } from '@cloudfrogger/goodui';
import { GoodExampleGridComponent } from '@cloudfrogger/goodui';
import { examples } from './examples/examples.data';
import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink, ActivatedRoute } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { GoodButtonComponent, GoodBadgeComponent, GoodSwitchComponent, GoodInputComponent, GoodAvatarComponent } from '@cloudfrogger/goodui';
import { categories, families, selectorCount } from './catalog.data';
import { IconComponent } from './icon';
@Component({selector:'studio-catalog',standalone:true,imports:[GoodTranslatePipe,GoodExampleGridComponent,RouterLink,IconComponent,GoodButtonComponent,GoodBadgeComponent,GoodSwitchComponent,GoodInputComponent,GoodAvatarComponent],templateUrl:'./catalog.html'})
export class CatalogComponent {
 readonly locale=inject(GoodLocaleService);

 readonly examples=examples;
 readonly categories=categories;readonly families=families;readonly count=selectorCount;readonly search=signal('');readonly sample=signal('');readonly toggle=signal(true);
 readonly params=toSignal(inject(ActivatedRoute).queryParamMap);readonly category=computed(()=>this.params()?.get('category')||'Alle');
 readonly filtered=computed(()=>families.filter(f=>(this.category()==='Alle'||f.category===this.category())&&[f.label,this.locale.t(f.label),f.category,this.locale.t(f.category),...f.selectors].join(' ').toLowerCase().includes(this.search().toLowerCase())));
 readonly grouped=computed(()=>categories.map(c=>({...c,items:this.filtered().filter(f=>f.category===c.name)})).filter(c=>c.items.length));
}
