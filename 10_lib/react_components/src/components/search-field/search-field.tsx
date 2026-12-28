import {MagnifierIcon} from '../../icons/icons.tsx';

export type SearchFieldProps = {label?: string; placeholder?: string; name?: string; defaultValue?: string};

export function SearchField({label, placeholder, name, defaultValue}: SearchFieldProps) {
  return (
    <div role="search">
      <label className="zm-search">
        <MagnifierIcon />
        <span className="zm-sr">{label ?? 'Search'}</span>
        <input
          className="zm-type-ui"
          type="search"
          placeholder={placeholder ?? 'Search'}
          name={name}
          defaultValue={defaultValue}
        />
      </label>
    </div>
  );
}
