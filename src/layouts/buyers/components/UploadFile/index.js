import { useCallback, useState, useRef } from "react";
import { useDropzone } from "react-dropzone";
import { IconButton } from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import { toast } from "react-toastify";

import { Container, Grid } from "@mui/material";
import CloudUploadIcon from "@mui/icons-material/CloudUpload";

import MDBox from "components/MDBox";
import MDButton from "components/MDButton";
import MDTypography from "components/MDTypography";

const UploadFile = ({ open, onClose, submitButton = false, handleSubmit }) => {
  const [uploadedFiles, setUploadedFiles] = useState();
  const fileInputRef = useRef(null);

  const onDrop = useCallback((acceptedFiles, fileRejections) => {
    if (fileRejections.length > 0) {
      toast.error("Only Excel files are allowed");
      return;
    }
    setUploadedFiles([acceptedFiles[0]]);
    readFile(acceptedFiles[0]);
  }, []);

  const { getRootProps, getInputProps } = useDropzone({
    onDrop,
    multiple: false,
    noClick: true,
    accept: {
      "application/vnd.ms-excel": [".xls"],
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": [".xlsx"],
    },
  });

  const readFile = async (file) => {
    onClose(file);
  };

  const handleClearFile = () => {
    setUploadedFiles(null);
    onClose(null);

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const inputProps = getInputProps();

  const handleBrowseClick = () => {
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  const onSubmit = () => {
    handleSubmit();
    handleClearFile();
  };

  return (
    <Container maxWidth="lg">
      <Grid container mt={3} justifyContent="center" alignItems="center">
        <Grid item xs={12} sm={12} md={9} lg={9}>
          <MDBox mb={2} textAlign="center">
            <MDTypography variant="h6" fontWeight="bold" color="dark">
              Please upload a file in one of the following formats: .xls or .xlsx.
            </MDTypography>
          </MDBox>
          {uploadedFiles && (
            <MDBox display="flex" mb={1}>
              <MDTypography variant="body1">{uploadedFiles[0]?.path}</MDTypography>
              <IconButton onClick={handleClearFile} size="small">
                <CloseIcon fontSize="small" />
              </IconButton>
            </MDBox>
          )}

          <MDBox
            {...getRootProps({ className: "dropzone" })}
            sx={{
              border: "2px dashed #aaaaaa",
              borderRadius: 1,
              p: 6,
              mb: 3,
              textAlign: "center",
              bgcolor: "background.paper",
            }}
          >
            <input
              type="file"
              accept={inputProps.accept}
              multiple={false}
              onChange={inputProps.onChange}
              onClick={inputProps.onClick}
              ref={fileInputRef}
              style={{ display: "none" }}
            />
            <CloudUploadIcon color="success" sx={{ fontSize: "5rem" }} />
            <MDTypography variant="body1">
              Drag and drop file here, or click to select file
            </MDTypography>
            <MDButton
              color="success"
              variant="contained"
              sx={{ mt: 2, color: "white" }}
              onClick={handleBrowseClick}
            >
              Browse Files
            </MDButton>
          </MDBox>
          {submitButton && (
            <MDBox display="flex" justifyContent="center" mt={3} mb={6}>
              <MDButton onClick={onSubmit} variant="contained" color="success">
                Submit
              </MDButton>
            </MDBox>
          )}
        </Grid>
      </Grid>
    </Container>
  );
};

export default UploadFile;
