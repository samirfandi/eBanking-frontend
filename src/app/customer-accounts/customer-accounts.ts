import { Component, OnInit, signal, Signal } from '@angular/core';
import { ActivatedRoute, Route, Router } from '@angular/router';
import { CustomerModel } from '../models/customer';
import { AsyncPipe, JsonPipe } from '@angular/common';
import { AccountModel } from '../models/accountModel';
import { AccountService } from '../services/account-service';
import { Observable } from 'rxjs';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
/**
 * CustomerAccounts Component
 *
 * Responsible for managing customer bank accounts.
 *
 * Provides functionalities to:
 * - Retrieve customer accounts.
 * - Create saving accounts.
 * - Create current accounts.
 * - Delete existing accounts.
 * - Navigate to account operations.
 */
@Component({
  imports: [JsonPipe, AsyncPipe, ReactiveFormsModule],
  selector: 'app-customer-accounts',
  styleUrl: './customer-accounts.css',
  templateUrl: './customer-accounts.html',
})
export class CustomerAccounts implements OnInit{



  /**
   * Reactive form used to create a new bank account.
   *
   * Contains:
   * - type: Account type (SavingAccount or CurrentAccount).
   * - initialBalance: Initial account balance (minimum 100).
   * - overDraft: Authorized overdraft (maximum 1000).
   */
  newAccountFormGroup! : FormGroup

  /**
   * Customer identifier retrieved from the route parameters.
  */
  private accountId! :string;

   /**
   * Customer information received through Angular Router navigation state.
  */
  private customer! :CustomerModel;


  /**
   * Signal containing an Observable of the customer's bank accounts.
   * Updated whenever accounts are created or deleted.
  */
  private customerAccounts = signal<Observable<Array<AccountModel>> | undefined>(undefined);

  /**
   * Component constructor.
   *
   * @param route Provides access to route parameters.
   * @param router Handles navigation between Angular components.
   * @param accountService Provides account-related backend operations.
   * @param fb FormBuilder used to initialize reactive forms.
  */
  constructor(private route: ActivatedRoute,
              private router: Router,
              private accountService: AccountService,
              private fb: FormBuilder){
  }



  /**
   * Angular lifecycle hook.
   *
   * Initializes customer information, creates the account form,
   * and retrieves the customer's existing bank accounts.
  */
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



  /**
   * Retrieves all bank accounts associated with the current customer.
   *
   * Updates the customerAccounts signal with the Observable
   * returned by the AccountService.
  */
  getCustomerAccounts(){
    this.customerAccounts.set(this.accountService.customerAccounts(this.accountId));
  }


  /**
   * Creates a new bank account based on the selected account type.
   *
   * Supports two account types:
   * - SavingAccount
   * - CurrentAccount
   *
   * After successful creation, refreshes the account list
   * and displays a confirmation message.
  */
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


  /**
   * Deletes a bank account using its unique identifier.
   *
   * @param accountId The identifier of the account to delete.
   *
   * After successful deletion, refreshes the account list
   * and displays a confirmation message.
  */
  handleDeleteAccount(accountId : string) {
    this.accountService.deleteAccount(accountId).subscribe({
      next: () => {
        this.getCustomerAccounts(),
        alert("The account has been deleted successfully !")
      },
      error : err => {console.log(err)}
    })
  }

  
   /**
   * Navigates to the account operations component.
   *
   * Passes the selected account identifier through Angular Router state.
   *
   * @param accountId The identifier of the account whose operations
   *                  need to be displayed.
   */
   handleAccountOperations(accountId:string) {
    alert("operations");
    //this.router.navigate(['/accounts']);
    this.router.navigate(['/accountOperations'], {
    state: { accountId: accountId }
  });
  }
}






