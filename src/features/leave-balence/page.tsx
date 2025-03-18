import React, { Fragment } from 'react'
import Header, { HeaderPageTitle } from '../shared/header'
import LeaveBalenceForm from './components/LeaveBalenceForm'

const LeaveBalence = () => {
  return (
   <Fragment>
      <Header>
            <HeaderPageTitle>Leave Balence</HeaderPageTitle>
            <img src="/images/ic_notify.svg" className="h-4 w-4 mr-2" alt="" />
          </Header>


<div>

  <LeaveBalenceForm/>
</div>

   </Fragment>)
}

export default LeaveBalence