import { buildSchema } from 'graphql';
import User from '../models/User';
import Company from '../models/Company';

const schema = buildSchema(`
  type User { _id: ID, firstName: String, lastName: String, email: String, role: String }
  type Company { _id: ID, companyName: String, companyEmail: String, approvedByAdmin: Boolean }
  type AllData { users: [User], companies: [Company] }
  type Query { getAllData: AllData }
`);

const root = {
  getAllData: async () => {
    const users = await User.find().select('firstName lastName email role');
    const companies = await Company.find().select('companyName companyEmail approvedByAdmin');
    return { users, companies };
  }
};

export default { schema, rootValue: root };
