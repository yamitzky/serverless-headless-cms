import { Box, Button, Icon, Stack, StackProps } from '@chakra-ui/core'
import React from 'react'
import { FaChevronLeft, FaChevronRight, FaEllipsisH } from 'react-icons/fa'

type Props = {
  isEnd: boolean
  onNext: () => void
  onPrev: () => void
} & StackProps

export const Pagination: React.FC<Props> = ({
  onNext,
  onPrev,
  isEnd,
  ...props
}) => {
  const showPrev = page >= 2
  const showNext = !isEnd
  return (
    <Stack isInline justifyContent="space-between" {...props}>
      <Button
        size="sm"
        variant="outline"
        onClick={onNext}
        visibility={showPrev ? 'visible' : 'hidden'}
      >
        <Box as={FaChevronLeft} />
      </Button>
      <Button
        size="sm"
        variant="outline"
        onClick={onPrev}
        visibility={showNext ? 'visible' : 'hidden'}
      >
        <Box as={FaChevronRight} />
      </Button>
    </Stack>
  )
}
