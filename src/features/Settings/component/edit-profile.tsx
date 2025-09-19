// import { useState } from "react";
// import { update } from "@/http/generic-api";
// import toast from "react-hot-toast";
// import { IEmployee } from "@/types/employee";

// export interface ApiResponse<T> {
//   isSuccess: boolean;
//   code: number;
//   message: string;
//   data: T;
// }


// const EditEmployeeProfile = ({ employee, fetch }: { employee: IEmployee | null; fetch: () => void }) => {
//   const [formValues, setFormValues] = useState<Partial<IEmployee>>({});
//   const [isEditing, setIsEditing] = useState(false);
//   const [loading, setLoading] = useState(false);

//   const handleSave = async () => {
//   if (!employee?.id) {
//     toast.error("Employee ID not found");
//     return;
//   }

//   try {
//     setLoading(true);
//     const response = await update<Partial<IEmployee>, ApiResponse<IEmployee>>(
//       "profiles/createAndUpdate",
//       employee.id,
//       formValues
//     );

//     if (response.isSuccess) {
//       toast.success(response.message || "Profile updated successfully!");
//       setIsEditing(false);
//       fetch(); 
//     } else {
//       toast.error(response.message || "Update failed");
//     }
//   } catch (err) {
//     toast.error("Error updating profile");
//   } finally {
//     setLoading(false);
//   }
// };

//   return (
//     <div>
//       {isEditing ? (
//         <button onClick={handleSave} disabled={loading}>
//           {loading ? "Saving..." : "Save"}
//         </button>
//       ) : (
//         <button onClick={() => setIsEditing(true)}>Edit</button>
//       )}
//     </div>
//   );
// };

// export default EditEmployeeProfile;
