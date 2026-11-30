import { TableHTMLAttributes } from 'react'

const TableWrapper = ({ children, ...rest }: TableHTMLAttributes<HTMLTableElement>) => {
  return (
    <div className="w-full overflow-x-auto">
      <table {...rest}>{children}</table>
    </div>
  )
}

export default TableWrapper
