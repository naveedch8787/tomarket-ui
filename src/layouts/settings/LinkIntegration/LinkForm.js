import { useEffect, useState } from "react";
import { Formik, Form } from "formik";
import * as Yup from "yup";
import { Facebook, Instagram, LinkedIn, Language, X } from "@mui/icons-material";

import MDBox from "components/MDBox";
import MDButton from "components/MDButton";

import apiClient from "api-client";
import { useUser } from "context/userContext";
import { ACCOUNTS } from "api-client/endpoints";
import LinkAutocompleteField from "muiComponents/AutoComplete";
import { PLATFORM_BASE_URL } from "helper";

const platformIcons = {
  Website: <Language color="info" />,
  Facebook: <Facebook color="info" />,
  Instagram: <Instagram color="error" />,
  LinkedIn: <LinkedIn color="info" />,
  X: <X color="info" />,
};

const validationSchema = Yup.object().shape({
  links: Yup.array().of(
    Yup.object().shape({
      platform: Yup.string(),
      url: Yup.string().url("Invalid URL").nullable(),
    })
  ),
});

const SOCIAL_SUGGESTIONS = {
  Website: [],
  Facebook: [{ name: "https://facebook.com/" }],
  Instagram: [{ name: "https://instagram.com/" }],
  LinkedIn: [{ name: "https://linkedin.com/in/" }],
  X: [{ name: "https://x.com/" }],
};

const LinkForm = ({ initialValues, onSubmit }) => {
  const [formData, setFormData] = useState(initialValues || "");
  const { getAccountId } = useUser();

  const normalizeSocialUrl = (platform, value) => {
    if (!value) return "";

    if (/^https?:\/\//i.test(value)) return value;

    const base = PLATFORM_BASE_URL[platform] || "";
    return base ? `${base}${value}` : value;
  };

  useEffect(() => {
    const fetchLinks = async () => {
      try {
        const { data } = await apiClient.get(`${ACCOUNTS}/${getAccountId()}/urls`);

        const mappedLinks = [
          { platform: "Website", url: data?.website },
          { platform: "Facebook", url: data?.facebook },
          { platform: "Instagram", url: data?.instagram },
          { platform: "LinkedIn", url: data?.linkedin },
          { platform: "X", url: data.x },
        ];

        setFormData({ id: data?.id, links: mappedLinks });
      } catch (error) {
        console.error(error);
      }
    };

    fetchLinks();
  }, [getAccountId]);

  return (
    <Formik
      initialValues={formData}
      enableReinitialize
      validationSchema={validationSchema}
      onSubmit={onSubmit}
    >
      {({ values, errors, touched, setFieldValue }) => (
        <Form>
          <MDBox display="flex" flexDirection="column" gap={2}>
            {values?.links?.map((link, index) => (
              <MDBox
                key={index}
                display="flex"
                alignItems="center"
                gap={2}
                sx={{ backgroundColor: "white !important" }}
              >
                {platformIcons[link?.platform]}
                <LinkAutocompleteField
                  value={link?.url || ""}
                  onChange={(val) => {
                    const normalized = normalizeSocialUrl(link.platform, val);
                    setFieldValue(`links[${index}].url`, normalized);
                  }}
                  data={SOCIAL_SUGGESTIONS[link.platform] || []}
                  label={`${link.platform} URL`}
                  error={touched.links?.[index]?.url && Boolean(errors.links?.[index]?.url)}
                  helperText={touched.links?.[index]?.url && errors.links?.[index]?.url}
                />
              </MDBox>
            ))}
            <MDBox display="flex" justifyContent="space-between" alignItems="center">
              <MDBox></MDBox>
              <MDButton type="submit" variant="contained" color="success">
                Save Changes
              </MDButton>
            </MDBox>
          </MDBox>
        </Form>
      )}
    </Formik>
  );
};

export default LinkForm;
