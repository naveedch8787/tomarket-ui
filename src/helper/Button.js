import MDButton from "components/MDButton";

export const Button = ({ title = "", color = "success", handleClick }) => {
  return (
    <>
      {title && (
        <MDButton type="submit" onClick={handleClick} variant="gradient" color={color} fullWidth>
          {title}
        </MDButton>
      )}
    </>
  );
};
