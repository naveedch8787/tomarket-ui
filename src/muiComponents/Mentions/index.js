import { MentionsInput, Mention } from "react-mentions";
import { List, ListItem, ListItemText, useTheme } from "@mui/material";
import MDTypography from "components/MDTypography";

const MentionsInputField = ({
  value,
  onChange,
  placeholder = "Enter text and use @ to mention...",
  data,
  trigger = "@",
}) => {
  const theme = useTheme();

  return (
    <MentionsInput
      value={value}
      onChange={(e) => {
        onChange(e.target.value);
      }}
      placeholder={placeholder}
      style={{
        control: {
          backgroundColor: theme?.palette?.background?.paper,
          borderRadius: "8px",
          border: `1px solid ${theme?.palette?.divider}`,
          padding: "12px",
          fontFamily: theme?.typography?.fontFamily,
          fontSize: "14px",
          minHeight: "56px",
        },
        input: {
          fontFamily: theme?.typography?.fontFamily,
          fontSize: "14px",
          color: theme?.palette?.text?.primary,
          outline: "none",
          border: "none",
          padding: "8px 12px",
          margin: "0",
          lineHeight: "1.5",
        },
        highlighter: {
          padding: "8px 12px",
          border: "none",
          fontSize: "14px",
          lineHeight: "1.5",
        },
        suggestions: {
          list: {
            backgroundColor: theme?.palette?.background?.paper,
            border: `1px solid ${theme?.palette?.divider}`,
            borderRadius: "8px",
            boxShadow: theme?.shadows[3],
            fontFamily: theme?.typography?.fontFamily,
            fontSize: "14px",
          },
        },
      }}
      customSuggestionsContainer={(children) => (
        <List
          sx={{
            position: "absolute",
            top: "100%",
            left: "0",
            right: "0",
            minWidth: "300px",
            maxHeight: "120px",
            overflowY: "auto",
            zIndex: theme?.zIndex?.modal + 2,
            bgcolor: "background.paper",
            border: "1px solid",
            borderColor: "divider",
            borderRadius: "8px",
            boxShadow: theme?.shadows[8],
            mt: 0.5,
            "&::-webkit-scrollbar": {
              width: "6px",
            },
            "&::-webkit-scrollbar-thumb": {
              backgroundColor: "#4CAF50",
              borderRadius: "3px",
            },
          }}
        >
          {children}
        </List>
      )}
    >
      <Mention
        trigger={trigger}
        markup="@[__display__](__id__)"
        data={(search, callback) => {
          const filtered =
            search?.trim() === ""
              ? data
              : data.filter((item) => item?.name?.toLowerCase().includes(search?.toLowerCase()));
          callback(
            filtered.map((item) => ({
              id: String(item?.id),
              display: item?.name,
            }))
          );
        }}
        renderSuggestion={(suggestion, search, highlightedDisplay, index, focused) => (
          <ListItem
            component="div"
            sx={{
              py: 0.75,
              px: 2,
              minHeight: "40px",
              cursor: "pointer",
              backgroundColor: focused ? theme?.palette?.action?.selected : "transparent",
              color: theme?.palette.text.primary,
              transition: "background-color 0.15s ease-in-out",
              "&:hover": {
                backgroundColor: theme?.palette?.grey[100],
              },
            }}
          >
            <ListItemText
              primary={<MDTypography variant="body2">{suggestion.display}</MDTypography>}
            />
          </ListItem>
        )}
        displayTransform={(id, display) => `@${display}`}
      />
    </MentionsInput>
  );
};

export default MentionsInputField;
