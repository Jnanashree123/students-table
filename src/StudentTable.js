import React, { useState, useEffect } from "react";
import Swal from "sweetalert2";
import * as XLSX from "xlsx";
import { saveAs } from "file-saver";

function StudentTable() {

const [students,setStudents] = useState([]);
const [name,setName] = useState("");
const [email,setEmail] = useState("");
const [age,setAge] = useState("");
const [editId,setEditId] = useState(null);
const [errors,setErrors] = useState({});
const [loading,setLoading] = useState(true);

useEffect(()=>{

const storedStudents = localStorage.getItem("students");

if(storedStudents){
setStudents(JSON.parse(storedStudents));
}

setTimeout(()=>{
setLoading(false);
},1000);

},[]);

const validate = () => {

let newErrors = {}

if(!name.trim()){
newErrors.name="Name is required"
}

if(!email){
newErrors.email="Email is required"
}else if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)){
newErrors.email="Invalid email"
}

if(!age){
newErrors.age="Age required"
}else if(age < 1 || age > 120){
newErrors.age="Age must be between 1 and 120"
}

setErrors(newErrors)

return Object.keys(newErrors).length === 0

}

const handleSubmit=(e)=>{

e.preventDefault()

if(!validate()) return

let updatedStudents = []

if(editId){

updatedStudents = students.map(s =>
s.id === editId ? {...s,name,email,age} : s
)

setEditId(null)

}else{

const newStudent = {
id: Date.now(),
name,
email,
age
}

updatedStudents = [...students,newStudent]

}

setStudents(updatedStudents)

localStorage.setItem("students",JSON.stringify(updatedStudents))

setName("")
setEmail("")
setAge("")

}

const editStudent=(student)=>{

setName(student.name)
setEmail(student.email)
setAge(student.age)
setEditId(student.id)

}

const deleteStudent=(id)=>{

Swal.fire({
title:"Delete this student?",
icon:"warning",
showCancelButton:true,
confirmButtonColor:"#d33"
}).then(result=>{

if(result.isConfirmed){

const updatedStudents = students.filter(s=>s.id!==id)

setStudents(updatedStudents)

localStorage.setItem("students",JSON.stringify(updatedStudents))

}

})

}

const downloadExcel=()=>{

const worksheet = XLSX.utils.json_to_sheet(students)
const workbook = XLSX.utils.book_new()

XLSX.utils.book_append_sheet(workbook,worksheet,"Students")

const excelBuffer = XLSX.write(workbook,{
bookType:"xlsx",
type:"array"
})

const data = new Blob([excelBuffer],{
type:"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
})

saveAs(data,"students.xlsx")

}

if(loading){
return <div className="loading">Loading Students...</div>
}

return(

<div>

<form onSubmit={handleSubmit} className="mb-4">

<div className="row g-3">

<div className="col-md-3">

<input
className="form-control"
placeholder="Student Name"
value={name}
onChange={(e)=>setName(e.target.value)}
/>

{errors.name && <small className="text-danger">{errors.name}</small>}

</div>

<div className="col-md-3">

<input
className="form-control"
placeholder="Email Address"
value={email}
onChange={(e)=>setEmail(e.target.value)}
/>

{errors.email && <small className="text-danger">{errors.email}</small>}

</div>

<div className="col-md-2">

<input
type="number"
className="form-control"
placeholder="Age"
value={age}
onChange={(e)=>setAge(e.target.value)}
/>

{errors.age && <small className="text-danger">{errors.age}</small>}

</div>

<div className="col-md-2">

<button className="btn btn-success w-100">
{editId ? "Update" : "Add"}
</button>

</div>

<div className="col-md-2">

<button
type="button"
className="btn btn-primary w-100"
onClick={downloadExcel}
>
Download Excel
</button>

</div>

</div>

</form>

<table className="table table-striped table-hover">

<thead className="table-dark">

<tr>
<th>Name</th>
<th>Email</th>
<th>Age</th>
<th>Actions</th>
</tr>

</thead>

<tbody>

{students.map(student=>(

<tr key={student.id}>

<td>{student.name}</td>
<td>{student.email}</td>
<td>{student.age}</td>

<td>

<button
className="btn btn-warning btn-sm me-2"
onClick={()=>editStudent(student)}
>
Edit
</button>

<button
className="btn btn-danger btn-sm"
onClick={()=>deleteStudent(student.id)}
>
Delete
</button>

</td>

</tr>

))}

</tbody>

</table>

</div>

)

}

export default StudentTable