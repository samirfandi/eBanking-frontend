import { Component, OnInit, signal, Signal } from '@angular/core';
import { ActivatedRoute, Route, Router } from '@angular/router';
import { CustomerModel } from '../models/customer';
import { AsyncPipe, JsonPipe } from '@angular/common';
import { AccountModel } from '../models/accountModel';
import { AccountService } from '../services/account-service';
import { Observable } from 'rxjs';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';

@Component({
  imports: [JsonPipe, AsyncPipe, ReactiveFormsModule],
  selector: 'app-customer-accounts',
  styleUrl: './customer-accounts.css',
  templateUrl: './customer-accounts.html',
})
export class CustomerAccounts implements OnInit{



  newAccountFormGroup! : FormGroup
  private accountId! :string;
  private customer! :CustomerModel;

  private customerAccounts = signal<Observable<Array<AccountModel>> | undefined>(undefined);

  constructor(private route: ActivatedRoute,
              private router: Router,
              private accountService: AccountService,
              private fb: FormBuilder){
  }



  ngOnInit(): void {
    this.accountId = this.route.snapshot.params["id"];  
    //this.customer = this.router.getCurrentNavigation()?.extras.state as CustomerModel;
    this.customer = history.state.customer as CustomerModel;

    // initialize the form
     this.newAccountFormGroup = this.fb.group({
      type : this.fb.control(null, [Validators.required]),
      initialBalance : this.fb.control(null, [Validators.required, Validators.min(100)]),
      overDraft : this.fb.control(1000, [Validators.required, Validators.max(1000)])
    })

    this.getCustomerAccounts();
    
  }

  getCustomerAccounts(){
    this.customerAccounts.set(this.accountService.customerAccounts(this.accountId));
  }

  handleNewAccount(){

    let type = this.newAccountFormGroup.value.type;
    let initialBalance = this.newAccountFormGroup.value.initialBalance;
    let customerId = this.customer.id;

    if(type === "SavingAccount"){
      this.accountService.saveSavingAccount(customerId, initialBalance).subscribe({
      next: res => {
         this.getCustomerAccounts(),
        alert("The saving account has been saved successfully")
      },
      error: err => {console.log(err)}
    })
    }else if(type === "CurrentAccount"){
      let overDraft = this.newAccountFormGroup.value.overDraft;
      this.accountService.saveCurrentAccount(customerId,initialBalance,overDraft).subscribe({
        next: () => {
          this.getCustomerAccounts(),
          alert("The current account has been saved successfully")
        },
        error: err => {console.log(err)}
      })
    }   
  }

  handleDeleteAccount(accountId : string) {
    this.accountService.deleteAccount(accountId).subscribe({
      next: () => {
        this.getCustomerAccounts(),
        alert("The account has been deleted successfully !")
      },
      error : err => {console.log(err)}
    })
  }

  

   handleAccountOperations(accountId:string) {
    alert("operations");
    //this.router.navigate(['/accounts']);
    this.router.navigate(['/accountOperations'], {
    state: { accountId: accountId }
  });
  }
}






