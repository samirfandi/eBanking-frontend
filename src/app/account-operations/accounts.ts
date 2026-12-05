import { Component, OnInit, signal } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { catchError, Observable, throwError } from 'rxjs';
import { accountDetailsModel } from '../models/accountDetailsModel';
import { AccountService } from '../services/account-service';
import { AsyncPipe, DecimalPipe, DatePipe, JsonPipe } from '@angular/common';

@Component({
  imports: [ReactiveFormsModule, AsyncPipe, DecimalPipe, DatePipe, JsonPipe],
  selector: 'app-accounts',
  styleUrl: './accounts.css',
  templateUrl: './accounts.html',
})

/**
 * @component Accounts
 *
 * @description
 * Manages customer bank accounts and their associated operations.
 *
 * Responsibilities:
 * - Initialize account and operation reactive forms.
 * - Retrieve account details using an account ID.
 * - Display account information with pagination.
 * - Execute debit operations.
 * - Execute credit operations.
 * - Execute transfers between accounts.
 *
*/

export class Accounts implements OnInit{

  /**
   * Reactive form used to search for a customer account.
   * @property accountId - Identifier of the account to retrieve.
   */
  accountFormGroup! : FormGroup


  /**
   * Reactive form used to perform banking operations.
   *
   * @property operationType - Type of operation (DEBIT, CREDIT, TRANSFER).
   * @property amount - Transaction amount.
   * @property description - Transaction description.
   * @property accoundDestination - Destination account for transfers.
   */
  operationFormGroup! : FormGroup

  currentPage: number = 0;
  size: number = 5;

  private accountDetailsObservable =
  signal<Observable<accountDetailsModel> |undefined>(undefined);

  private accountError = signal<string | undefined>(undefined);

  private submitted = signal<boolean>(false);

  constructor(private fb: FormBuilder, private accountService: AccountService){}



  ngOnInit(): void {

    // account form
    this.accountFormGroup = this.fb.group({
      accountId : this.fb.control("")
    });

    // operation form
    this.operationFormGroup = this.fb.group({
      operationType : this.fb.control(null),
      amount : this.fb.control(0),
      description : this.fb.control(""),
      accoundDestination : this.fb.control(null)
    });

    // check if we have an id
     const accountId = history.state.accountId;

    if (accountId) {
      this.accountFormGroup.patchValue({accountId: accountId});
      this.handleSearchAccount();
      }
    
  }

  /**
  * Retrieves account information from the account service.
  *
  * @returns void
  */
  handleSearchAccount(){

    this.submitted.set(true);
    this.accountDetailsObservable.set(this.accountService.getAccount(this.accountFormGroup.value.accountId, this.currentPage, this.size).pipe(
      catchError(err => {
        this.accountError.set(err.message);
        return throwError(() => err);
      })
    ));
   
  }

  /**
   * Changes the current pagination page and reloads account details.
   *
   * @param page - The page number to display.
   * @returns void
  */
  goToPage(page: number) {
    this.currentPage = page;
    this.handleSearchAccount();
  }


  /**
   * Executes a banking operation.
   *
   * Supports:
   * - DEBIT: Withdraw money from an account.
   * - CREDIT: Deposit money into an account.
   * - TRANSFER: Transfer money to another account.
   *
   * Refreshes account information after successful execution.
   *
   * @returns void
   */
  handleAccountOperation() {
   
    let sourceId: string = this.accountFormGroup.value.accountId;
    let type: string = this.operationFormGroup.value.operationType;

    //data
    let amount: number = this.operationFormGroup.value.amount;
    let description: string = this.operationFormGroup.value.description;


    if(type === "DEBIT"){

      this.accountService.debit(sourceId, amount, description).subscribe({
        next: (_ =>{
          alert("Success debit"); this.handleSearchAccount();}),
        error:( (err)=> {
          console.log(err)
        })  
      });

    }else if(type === "CREDIT"){

      this.accountService.credit(sourceId, amount, description).subscribe({
        next: (_ => {
          alert("Success credit"); this.handleSearchAccount();}),
         error:( (err)=> {
          console.log(err)
        })
      });

    }else if(type === "TRANSFER"){

      let destinationId: string = this.operationFormGroup.value.accoundDestination;
      this.accountService.transfer(sourceId, destinationId, amount, description).subscribe({
        next: (_ => {
          alert("Success transfer"); this.handleSearchAccount();}),
         error:( (err)=> {
          console.log(err)
        })
      });;
    }


    this.operationFormGroup.reset();
  }

  maskAccountId(accountId: string) : string{
     
    let res:string = accountId.substring(0, 2) + "xxxx" + accountId.substring(accountId.length-2);
    return res;
  }
}