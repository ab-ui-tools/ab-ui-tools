import ReactCalendar from 'react-calendar';
import { useEffect, useRef, useState } from 'react';
import { addMonths, startOfMonth, subMonths } from 'date-fns';
import classNames from 'classnames';

import type { IDesktopViewProp } from './types';
import type { TItemValue } from '../../types/globalTypes';

import { getMonthOptions } from './options';
import { IconChevronLeft, IconChevronRight } from '../SVGIcons';
import { Select } from '../Select';
import { getYearOptions } from '../../utils/helpers';

const MIN_YEAR = 1971;

export const DesktopView = ({
  dataId,
  canRangeSelect,
  handleDayClick,
  draftValue,
  draftRange,
  getTileClassName,
  locale = 'en',
  selectedValue,
  maxYear,
  minYear,
  formatShortWeekday,
  startDate,
  ...props
}: IDesktopViewProp) => {
  const didInitScrollRef = useRef<boolean>(false);
  const [activeStartDate, setActiveStartDate] = useState<Date>(startOfMonth(startDate ?? new Date()));
  const nextMonthStartDate = startOfMonth(addMonths(activeStartDate, 1));

  const handleMonthChange = (month?: TItemValue) => {
    if (!month && month !== 0) return;
    setActiveStartDate(prev => new Date(prev.getFullYear(), +month, 1));
  };

  const handleYearChange = (year?: TItemValue) => {
    if (!year) return;
    setActiveStartDate(prev => new Date(+year, prev.getMonth(), 1));
  };

  const handleNextYearChange = (year?: TItemValue) => {
    if (!year) return;

    const newDate = new Date(Number(year), nextMonthStartDate.getMonth(), 1);
    const prevMonthDate = subMonths(newDate, 1);

    setActiveStartDate(() => prevMonthDate);
  };

  const goToPrevMonth = () => {
    setActiveStartDate(prev => {
      const prevDate = new Date(prev.getFullYear(), prev.getMonth() - 1, 1);
      if (prevDate.getFullYear() < MIN_YEAR) {
        return prev;
      }
      return prevDate;
    });
  };

  const goToNextMonth = () => {
    setActiveStartDate(prev => {
      const nextDate = new Date(prev.getFullYear(), prev.getMonth() + 1, 1);
      if (nextDate.getFullYear() > maxYear) {
        return prev;
      }
      return nextDate;
    });
  };

  const getSelectedMonth = (): Date => {
    let target: Date = startOfMonth(startDate ?? new Date());

    if (!didInitScrollRef.current) {
      if (selectedValue instanceof Date) {
        target = startOfMonth(selectedValue);
      } else if (Array.isArray(selectedValue) && selectedValue[0]) {
        target = startOfMonth(new Date(selectedValue[0]));
      }
    } else {
      if (draftValue instanceof Date) {
        target = startOfMonth(draftValue);
      } else if (Array.isArray(draftRange) && draftRange[0]) {
        target = startOfMonth(new Date(draftRange[0]));
      }
    }
    return target;
  };

  const yearOptions = getYearOptions(minYear, maxYear);
  const monthOptions = getMonthOptions(locale);

  useEffect(() => {
    const date = getSelectedMonth();
    didInitScrollRef.current = true;
    setActiveStartDate(startOfMonth(date));
  }, [selectedValue, draftValue, draftRange, startDate?.getTime()]);

  return (
    <div className="desktop-calendar">
      <div className="desktop-navigation">
        <IconChevronLeft onClick={goToPrevMonth} className="cursor-pointer" />
        <div className="navigation-selects">
          <div
            className={classNames('desktop-navigation__left pr-32', {
              ['single-calendar']: !canRangeSelect,
            })}
          >
            <Select
              size="small"
              setSelectedItem={m => handleMonthChange(Number(m))}
              selectedItem={activeStartDate.getMonth()}
              options={monthOptions}
            />
            <Select
              size="small"
              selectedItem={activeStartDate.getFullYear()}
              setSelectedItem={y => handleYearChange(Number(y))}
              options={yearOptions}
            />
          </div>
          {canRangeSelect && (
            <div className="desktop-navigation__right pl-32">
              <Select
                size="small"
                options={monthOptions}
                setSelectedItem={m => {
                  if (m) {
                    handleMonthChange(Number(m) - 1);
                  }
                }}
                selectedItem={nextMonthStartDate.getMonth()}
              />
              <Select
                size="small"
                selectedItem={nextMonthStartDate.getFullYear()}
                setSelectedItem={y => handleNextYearChange(Number(y))}
                options={yearOptions}
              />
            </div>
          )}
        </div>
        <IconChevronRight onClick={goToNextMonth} className="cursor-pointer" />
      </div>
      <div className="desktop-calendar-month">
        <ReactCalendar
          {...props}
          locale={locale}
          data-id={dataId}
          allowPartialRange
          showNeighboringMonth={false}
          onClickDay={handleDayClick}
          value={draftValue || draftRange || null}
          formatShortWeekday={formatShortWeekday}
          tileClassName={({ date }) => getTileClassName(date)}
          activeStartDate={activeStartDate}
          showNavigation={false}
        />
        {canRangeSelect && (
          <ReactCalendar
            {...props}
            locale={locale}
            data-id={dataId}
            allowPartialRange
            showNeighboringMonth={false}
            onClickDay={handleDayClick}
            value={draftValue || draftRange || null}
            formatShortWeekday={formatShortWeekday}
            tileClassName={({ date }) => getTileClassName(date)}
            activeStartDate={nextMonthStartDate}
            showNavigation={false}
          />
        )}
      </div>
    </div>
  );
};
