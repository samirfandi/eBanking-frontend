import { Routes } from '@angular/router';
import { Customers } from './customers/customers';
import { Accounts } from './account-operations/accounts';
import { AddCustomer } from './add-customer/add-customer';
import { CustomerAccounts } from './customer-accounts/customer-accounts';

export const routes: Routes = [
    {path: "customers", component: Customers},
    {path:"accountOperations", component: Accounts},
    {path: "addCustomer",component: AddCustomer},
    {path: "customerAccounts/:id", component: CustomerAccounts}
];
