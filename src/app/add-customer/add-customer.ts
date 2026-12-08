import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Customer } from '../services/customer';
import { CustomerModel } from '../models/customer';


/**
 * @Component decorator:
 * Defines this class as an Angular component.
 *
 * selector: The HTML tag used to display this component.
 * templateUrl: Path to the component's HTML template.
 * styleUrl: Path to the component's CSS stylesheet.
 * imports: Modules required by this component.
 */
@Component({
  imports: [ReactiveFormsModule],
  selector: 'app-add-customer',
  styleUrl: './add-customer.css',
  templateUrl: './add-customer.html',
})

/**
 * AddCustomer component:
 * A component that allows users to add a new customer.
 *
 */
export class AddCustomer implements OnInit{


  newCustomerFormGroup! : FormGroup;

  /**
   * Constructor:
   *
   * fb: FormBuilder.
   * customerService: Customer service used to communicate
   * with the backend and save customer information.
   */
  constructor(private fb: FormBuilder, private customerService : Customer){}


  /**
   * ngOnInit():
   *
   * Initialize the reactive form.
  */
  ngOnInit(): void {

     /**
       * Name form control:
       *
       * Initial value: empty string.
       *
       * Validators.required:
       * Ensures that the field is not empty.
       *
       * Validators.minLength(3):
       * Requires at least 3 characters.
       *
       * Validators.pattern(...):
       * Allows only letters, spaces, apostrophes and hyphens.
      */
    this.newCustomerFormGroup = this.fb.group({
      name : this.fb.control("", [Validators.required, Validators.minLength(3), Validators.pattern(/^[a-zA-ZÀ-ÿ\s'-]+$/)]),
      email : this.fb.control("", [Validators.required, Validators.email])
    })
  }


   /**
   * handleSaveCustomer():
   *
   * Retrieves the information entered in the form
   * and sends it to the Customer service for saving.
   *
   * This method can be called from the HTML template
   * when the user submits the form.
  */
  handleSaveCustomer() {

    let customer: CustomerModel = this.newCustomerFormGroup.value;
    this.customerService.saveCustomer(customer).subscribe({
      next: res => {
        alert("The customer has been saved successfully")
      },
      error: err => {console.log(err)}
    })
  }





}
