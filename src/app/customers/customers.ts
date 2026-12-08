import { HttpClient } from '@angular/common/http';
import { Component, inject, OnInit, signal } from '@angular/core';
import { catchError, map, Observable, throwError } from 'rxjs';
import { Customer } from '../services/customer';
import { JsonPipe } from '@angular/common';
import { CustomerModel } from '../models/customer';
import { AsyncPipe } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { Route, Router } from '@angular/router';



@Component({
  imports: [JsonPipe, AsyncPipe, ReactiveFormsModule],
  selector: 'app-customers',
  styleUrl: './customers.css',
  templateUrl: './customers.html',
})


/**
 * Customers component:
 *
 * Responsible for displaying, searching, deleting
 * and navigating between customer-related pages.
 *
 * Implements OnInit to initialize the component.
 */
export class Customers implements OnInit{




  private customers = signal<Observable<Array<CustomerModel>> | undefined>(undefined);

  /**
   * Dependency Injection using inject():
   *
   * Injects HttpClient directly into the class.
   *
   * HttpClient is used to communicate with backend APIs.
  */
  private http = inject(HttpClient);

  private errorMessage = signal<string | undefined >(undefined);
  private searchFormGroup! : FormGroup ;

  constructor(private customerService : Customer, private fb : FormBuilder, private router: Router){}

  

  ngOnInit(): void {
    
    /**
    this.customers.set(this.customerService.getCustomers().pipe(
      catchError(err => {
        this.errorMessage.set(err.message);
        return throwError(() => err);
      })
    ));
    */


    this.searchFormGroup = this.fb.group({
      keyword : this.fb.control("")
    });


    this.handleSearchCustomers();

  }

  
  
  /**
   * handleSearchCustomers():
   *
   * Searches for customers using the keyword
   * entered in the search form.
  */  
  handleSearchCustomers() {

    let kw : string = this.searchFormGroup.value.keyword;

    this.customers.set(this.customerService.searchCustomers(kw).pipe(
      catchError(err => {
        this.errorMessage.set(err.message);
        return throwError(() => err);
      }))
    );

  }


  handleDeleteCustomer(customer: CustomerModel) {

  this.customerService.deleteCustomer(customer.id).subscribe({
    next: () => {

      alert(`Customer ${customer.id} deleted successfully!`);

      this.customers.update(customers$ =>
        customers$?.pipe(
        map(data => data.filter(c => c.id !== customer.id))
        ));
    },
    error: err => {
      console.error(err);
    }
  });
  }

  handleCustomerAccounts(customer: CustomerModel) {

    this.router.navigateByUrl("customerAccounts/"+customer.id, {state: {customer}});
    
  }





}
