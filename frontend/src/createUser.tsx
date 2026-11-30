import { ReactElement,useState,ChangeEvent  } from "react";
import { useNavigate,Link,useOutletContext  } from "react-router-dom";
import emptyUserImage from './media/no-profile-picture-15257_128.png';
import { createUser } from './api/user_api';

export default function CreateUser(): ReactElement  {

  return (<>
  <h1>Create User</h1>
  <CreateUserForm />
  </>);
}

function CreateUserForm():ReactElement {
  const navigate = useNavigate();
  const {userData,setUserData} = useOutletContext();
  const updateUserData = (newUserName) => {
      setUserData({userName : newUserName,userImage : userData.userImage});
    }
  const [formData, setFormData] = useState({
    username: '',
    password: '',
    email: '',
    profile_pic: ''
  });

    const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prevData) => ({
      ...prevData,
      [name]: value
    }));
  };

    const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault(); // Prevents the page from refreshing
    console.log('Submitted Data:', formData);
    //TODO: This is a stub for an actual API call to be implemented later
    try {
      const submitUserResult = createUser(formData.username,formData.password,formData.email,formData.profile_pic);
      console.log(submitUserResult);
    } catch (err) {
      
    }
    updateUserData(formData.username);
    navigate('/',{});
    //end stub
  };

  return (
  <>
        <form onSubmit={handleSubmit}>
      <div>
        <label htmlFor="username">Username:</label>
        <input
          type="text"
          id="username"
          name="username"
          onChange={handleChange}
          required
        />
      </div>

      <div>
        <label htmlFor="password">Password:</label>
        <input
          type="password"
          id="password"
          name="password"
          onChange={handleChange}
          required
        />
      </div>

      <div>
        <label htmlFor="email">Email:</label>
        <input
          type="email"
          id="email"
          name="email"
          onChange={handleChange}
          required
        />
      </div>

      <div>
        <label htmlFor="Profile Picture">Link to profile picture?</label>
        <input
          type="url"
          id="profile_pic"
          name="profile_pic"
          onChange={handleChange}
        />
      </div>

      <button type="submit">Send</button>
    </form>
  </>);
}