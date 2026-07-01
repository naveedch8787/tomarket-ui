import { toast } from "react-toastify";

import MDBox from "components/MDBox";
import MDTypography from "components/MDTypography";
import LinkForm from "./LinkForm";
import apiClient from "api-client";
import { ACCOUNTS } from "api-client/endpoints";
import { useFunText } from "hooks/useFunText";

const LinkIntegration = () => {
  const initialValues = { links: [] };
  const { getFunText } = useFunText();

  const handleSubmit = async (values) => {
    const { id, links } = values;
    const payload = {
      website: links.find((link) => link.platform === "Website")?.url || null,
      x: links.find((link) => link.platform === "Twitter")?.url || null,
      facebook: links.find((link) => link.platform === "Facebook")?.url || null,
      instagram: links.find((link) => link.platform === "Instagram")?.url || null,
      linkedin: links.find((link) => link.platform === "LinkedIn")?.url || null,
    };

    try {
      await apiClient.patch(`${ACCOUNTS}/${id}`, payload);
      toast.success("Links updated Successfully");
    } catch (error) {
      toast.error(error?.response?.data?.message || error?.message);
    }
  };

  return (
    <>
      <MDBox pt={1} display="flex" justifyContent="space-between">
        <MDTypography variant="h4" gutterBottom>
          {getFunText("settings.integrations")}
        </MDTypography>
      </MDBox>
      <MDBox pt={2}>
        <LinkForm initialValues={initialValues} onSubmit={handleSubmit} />
      </MDBox>
    </>
  );
};

export default LinkIntegration;
