import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { DeviceregisterRoutingModule } from './deviceregister-routing.module';
import { DeviceRegisterComponent } from './deviceregister.component';
import { SharedModule } from 'src/app/shared/shared.module';

@NgModule({
    declarations: [DeviceRegisterComponent],
    imports: [
        CommonModule,
        DeviceregisterRoutingModule,
        SharedModule
    ]
})
export class DeviceregisterModule { }
